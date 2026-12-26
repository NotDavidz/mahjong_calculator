import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { DoraSheet } from '@/components/game/dora-sheet';
import { DrawSheet } from '@/components/game/draw-sheet';
import { GameLog } from '@/components/game/game-log';
import { GameSetup } from '@/components/game/game-setup';
import { GameTable } from '@/components/game/game-table';
import { AdjustSheet, MoreSheet, PenaltySheet, UndoSheet } from '@/components/game/more-sheets';
import { RoundReview } from '@/components/game/round-review';
import { SeatsSheet } from '@/components/game/seats-sheet';
import { WinSheet } from '@/components/game/win-sheet';
import { HandSteps } from '@/components/hand-steps';
import { MODES } from '@/components/mode-list';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { useBackButton } from '@/hooks/use-back-button';
import { useHandFlow, type HandSource } from '@/hooks/use-hand-flow';
import { useLocale } from '@/i18n/locale';
import { wakeServer } from '@/lib/api';
import { playerName, roundLabelWithHonba } from '@/lib/describe-game';
import {
  dealerMayStop,
  playRound,
  replay,
  seatWind,
  windAt,
  type Game,
  type Round,
  type Win,
} from '@/lib/game';
import { decodeGame, encodeGame } from '@/lib/game-code';
import { countYakuman } from '@/lib/scoring';
import { decodeSeats, encodeSeats } from '@/lib/seats';
import { shareLink } from '@/lib/share';
import { load, save } from '@/lib/storage';
import { playerCount } from '@/lib/tiles';

export { ErrorScreen as ErrorBoundary } from '@/components/error-screen';

type GameView = 'table' | 'setup' | 'log';
type SheetName = 'draw' | 'dora' | 'seats' | 'more' | 'adjust' | 'penalty' | 'undo';
/** The win being entered. `from` is undefined until it has been chosen. */
type WinInProgress = { player: number; from: number | null | undefined };

const loadGame = (): Game | null => {
  const code = load('game');
  if (!code) return null;
  try {
    return decodeGame(code);
  } catch (error) {
    console.error('The saved game could not be read:', error);
    return null;
  }
};

/** Keeps score for a whole game. */
export default function GameScreen() {
  const lang = useLocale();
  const { t } = lang;
  const router = useRouter();
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });

  // Undefined until loaded: the web page is pre-rendered, where nothing is saved.
  const [game, setGame] = useState<Game | null | undefined>(undefined);
  const [facePlayers, setFacePlayers] = useState(true);
  const [seatsCode, setSeatsCode] = useState<string | null>(null);
  const [view, setView] = useState<GameView>('table');
  const [sheet, setSheet] = useState<SheetName | null>(null);
  const [winInProgress, setWinInProgress] = useState<WinInProgress | null>(null);
  /** The round waiting to be confirmed. */
  const [pending, setPending] = useState<Round | null>(null);
  /** The indicators before the latest round was confirmed, in case it is undone. */
  const lastDora = useRef<{ rounds: number; dora: string[] } | null>(null);
  const [notice, setNotice] = useState<'linkCopied' | 'shareFailed' | null>(null);

  useEffect(() => {
    wakeServer();
    setGame(loadGame());
    setFacePlayers(load('facePlayers') !== 'no');
    setSeatsCode(load('seats'));
  }, []);

  const update = (next: Game) => {
    setGame(next);
    save('game', encodeGame(next));
  };

  const addWin = (value: Omit<Win, 'player'>) => {
    if (!game || !winInProgress || winInProgress.from === undefined) return;
    const { player, from } = winInProgress;
    const earlier = pending?.type === 'win' ? pending.wins : [];
    setPending({
      type: 'win',
      riichi: game.riichi,
      from,
      wins: [...earlier, { ...value, player }],
    });
    setWinInProgress(null);
  };

  const flow = useHandFlow(t, ({ tiles, winIndex, context, result }) =>
    addWin({
      han: result.han,
      fu: result.fu,
      yakuman: countYakuman(result),
      hand: {
        ...tiles,
        winIndex,
        doraIndicators: context.doraIndicators,
        uraDoraIndicators: context.riichi === 'none' ? [] : context.uraDoraIndicators,
        yaku: result.yaku,
      },
    })
  );

  const goBack = () => {
    if (pending?.type === 'win' && game) {
      // Reopen the last win rather than losing the hand that was just entered.
      const { from, wins } = pending;
      const { player, hand } = wins[wins.length - 1];
      setPending(wins.length > 1 ? { ...pending, wins: wins.slice(0, -1) } : null);
      setWinInProgress({ player, from });
      const isInFlow = flow.context.seatWind === seatWind(player, replay(game).table);
      if (hand && isInFlow) flow.goTo('context');
    } else if (pending) setPending(null);
    else if (view === 'log' || (view === 'setup' && game)) setView('table');
    else router.canGoBack() ? router.back() : router.replace('/');
  };
  // While a hand is being entered, the flow handles the back button itself.
  useBackButton(flow.step ? null : goBack);

  if (game === undefined) return <View style={styles.blank} />;

  if (game === null || view === 'setup') {
    return (
      <GameSetup
        initial={game}
        defaultMode={MODES.find(mode => mode === load('mode')) ?? 'four'}
        onBack={goBack}
        onStart={next => {
          update(next);
          setView('table');
          setNotice(null);
        }}
      />
    );
  }

  const state = replay(game);
  const { table, results, isOver } = state;
  const seats = decodeSeats(seatsCode, playerCount(game.rules.mode));
  const name = (player: number) => playerName(game, player, t);

  const share = async () => {
    try {
      setNotice((await shareLink(encodeGame(game))) === 'copied' ? 'linkCopied' : null);
    } catch (error) {
      console.error('Sharing failed:', error);
      setNotice('shareFailed');
    }
  };

  const review = (round: Round) => {
    setSheet(null);
    setPending(round);
  };

  const confirm = (round: Round) => {
    const rounds = [...game.rounds, round];
    // A correction can be made in the middle of a round, which then goes on.
    update(round.type === 'adjust' ? { ...game, rounds } : { ...game, rounds, riichi: [], dora: [] });
    lastDora.current = { rounds: rounds.length, dora: game.dora };
    setPending(null);
    setNotice(null);
  };

  const doraBefore = (last: Round): string[] => {
    if (last.type === 'adjust') return game.dora;
    if (lastDora.current?.rounds === game.rounds.length) return lastDora.current.dora;
    // After a reload, a scanned win still knows them.
    const wins = last.type === 'win' ? last.wins : [];
    return wins.find(win => win.hand)?.hand?.doraIndicators ?? [];
  };

  const undo = () => {
    const last = game.rounds.at(-1);
    if (!last) return;
    update({
      ...game,
      rounds: game.rounds.slice(0, -1),
      riichi: 'riichi' in last ? last.riichi : game.riichi,
      dora: doraBefore(last),
      ended: false,
    });
    setSheet(null);
  };

  const enterTiles = (source: HandSource) => {
    if (!winInProgress) return;
    const { player, from } = winInProgress;
    // Everyone who wins off the same discard shares the dora indicators.
    const earlier = pending?.type === 'win' ? pending.wins.find(win => win.hand)?.hand : undefined;
    flow.begin(source, {
      mode: game.rules.mode,
      isTsumo: from === null,
      riichi: game.riichi.includes(player) ? 'riichi' : 'none',
      seatWind: seatWind(player, table),
      roundWind: windAt(table.wind),
      honba: table.honba,
      doraIndicators: game.dora.length > 0 ? game.dora : earlier?.doraIndicators ?? [],
      uraDoraIndicators: earlier?.uraDoraIndicators ?? [],
    });
  };

  if (flow.step && winInProgress) {
    return (
      <HandSteps flow={flow} game={{
          hasRiichi: game.riichi.includes(winInProgress.player),
          hasDora: game.dora.length > 0,
        }} />
    );
  }

  const winSheet = winInProgress && (
    <WinSheet
      game={game}
      table={table}
      player={winInProgress.player}
      from={winInProgress.from}
      isSecondWinner={pending !== null}
      loading={flow.loading}
      notice={flow.notice}
      onChooseFrom={from => setWinInProgress({ ...winInProgress, from })}
      onEnterTiles={enterTiles}
      onEnterValue={addWin}
      onClose={() => {
        flow.cancel();
        setWinInProgress(null);
      }}
    />
  );

  if (pending) {
    return (
      <>
        <RoundReview
          // Starts afresh for each further winner.
          key={pending.type === 'win' ? pending.wins.length : 0}
          game={game}
          result={playRound(table, pending)}
          endsGame={replay({ ...game, rounds: [...game.rounds, pending] }).isOver}
          onBack={goBack}
          onConfirm={() => confirm(pending)}
          onAddWinner={player =>
            pending.type === 'win' && setWinInProgress({ player, from: pending.from })
          }
        />
        {winSheet}
      </>
    );
  }

  const last = results.at(-1);
  const undoSheet = sheet === 'undo' && last && (
    <UndoSheet game={game} last={last} onUndo={undo} onClose={() => setSheet(null)} />
  );

  if (view === 'log' || isOver) {
    return (
      <>
        <Screen
          {...lang}
          title={isOver ? t.game.final : roundLabelWithHonba(table, t)}
          backLabel={t.back}
          onBack={goBack}
          footer={
            <>
              {notice && <Notice message={t.game[notice]} tone={notice === 'linkCopied' ? 'good' : 'bad'} />}
              <Button label={t.game.shareGame} icon="share" onPress={share} />
              {isOver && (
                <View style={styles.pair}>
                  {game.ended ? (
                    <Button
                      label={t.game.resume}
                      variant="secondary"
                      onPress={() => update({ ...game, ended: false })}
                      style={styles.half}
                    />
                  ) : (
                    <Button
                      label={t.game.undoRound}
                      icon="undo"
                      variant="secondary"
                      onPress={() => setSheet('undo')}
                      style={styles.half}
                    />
                  )}
                  <Button
                    label={t.game.newGame}
                    variant="secondary"
                    onPress={() => setView('setup')}
                    style={styles.half}
                  />
                </View>
              )}
            </>
          }
        >
          <GameLog game={game} replay={state} />
        </Screen>
        {undoSheet}
      </>
    );
  }

  return (
    <View style={styles.blank}>
      <GameTable
        game={game}
        table={table}
        seats={seats}
        facePlayers={facePlayers}
        stopHint={dealerMayStop(state, game.rules) ? t.game.stopHint(name(table.dealer)) : null}
        notice={notice && t.game[notice]}
        onBack={goBack}
        onWin={player => setWinInProgress({ player, from: undefined })}
        onToggleRiichi={player =>
          update({
            ...game,
            riichi: game.riichi.includes(player)
              ? game.riichi.filter(p => p !== player)
              : [...game.riichi, player].sort(),
          })
        }
        onDraw={() => setSheet('draw')}
        onOpenLog={() => setView('log')}
        onShare={share}
        onUndo={last ? () => setSheet('undo') : null}
        onMore={() => setSheet('more')}
        onEnd={() => update({ ...game, ended: true })}
        onSeats={() => setSheet('seats')}
        onDora={() => setSheet('dora')}
      />
      {winSheet}
      {undoSheet}
      {sheet === 'draw' && <DrawSheet game={game} table={table} onDone={review} onClose={() => setSheet(null)} />}
      {sheet === 'more' && (
        <MoreSheet
          facePlayers={facePlayers}
          onChangeFacePlayers={value => {
            setFacePlayers(value);
            save('facePlayers', value ? 'yes' : 'no');
          }}
          onSeats={() => setSheet('seats')}
          onAdjust={() => setSheet('adjust')}
          onPenalty={() => setSheet('penalty')}
          onOpenRules={() => {
            setSheet(null);
            router.push('/rules');
          }}
          onEnd={() => {
            setSheet(null);
            update({ ...game, ended: true });
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'dora' && (
        <DoraSheet
          mode={game.rules.mode}
          dora={game.dora}
          onChange={dora => update({ ...game, dora })}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'seats' && (
        <SeatsSheet
          game={game}
          table={table}
          seats={seats}
          onChange={next => {
            const code = encodeSeats(next);
            setSeatsCode(code);
            save('seats', code);
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'penalty' && (
        <PenaltySheet game={game} table={table} onDone={review} onClose={() => setSheet(null)} />
      )}
      {sheet === 'adjust' && (
        <AdjustSheet game={game} table={table} onDone={review} onClose={() => setSheet(null)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: Colors.felt },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
