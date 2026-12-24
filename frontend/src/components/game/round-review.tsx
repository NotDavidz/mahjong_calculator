import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen, Section } from '@/components/screen';
import { Sunburst } from '@/components/sunburst';
import { WinDetails } from '@/components/win-details';
import { WindBadge } from '@/components/wind-badge';
import { Colors, Fonts, TierColors } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { formatDelta, playerName, roundLabelWithHonba, valueLabel } from '@/lib/describe-game';
import { basePoints, seatWind, winDeltas, type Game, type RoundResult } from '@/lib/game';
import { formatPoints, getScoreTier } from '@/lib/scoring';
import { PlayerTag, RoundOutcome } from './round-outcome';

type Props = {
  game: Game;
  result: RoundResult;
  endsGame: boolean;
  onBack: () => void;
  onConfirm: () => void;
  /** Add another winner off the same discard. */
  onAddWinner: (player: number) => void;
};

/** The point transfer, shown before it is applied. */
export const RoundReview = ({ game, result, endsGame, onBack, onConfirm, onAddWinner }: Props) => {
  const lang = useLocale();
  const { t } = lang;
  const { round, before, after, deltas } = result;
  const [choosingWinner, setChoosingWinner] = useState(false);

  const wins = round.type === 'win' ? round.wins : [];
  const from = round.type === 'win' ? round.from : null;
  const biggest = wins.length
    ? wins.reduce((a, b) => (basePoints(b) > basePoints(a) ? b : a))
    : null;
  const tier = biggest && getScoreTier(biggest);
  const candidates =
    from === null
      ? []
      : [...before.scores.keys()].filter(p => p !== from && !wins.some(win => win.player === p));

  const thisRound = roundLabelWithHonba(before, t);
  const nextRound = roundLabelWithHonba(after, t);

  return (
    <Screen
      {...lang}
      title={thisRound}
      backLabel={t.back}
      onBack={onBack}
      heroColor={TierColors[tier ?? 'normal']}
      hero={
        <View style={styles.hero}>
          {tier && <Sunburst />}
          <RoundOutcome game={game} round={round} table={before} onFelt />
          {wins.map(win => (
            <View key={win.player} style={styles.win}>
              {wins.length > 1 && <WindBadge wind={seatWind(win.player, before)} size={36} />}
              <View style={styles.value}>
                <Text style={styles.points}>
                  {formatPoints(winDeltas(win, win.player, from, before, 0)[win.player])}
                </Text>
                <Text style={styles.valueLabel}>{valueLabel(win, t)}</Text>
              </View>
            </View>
          ))}
        </View>
      }
      footer={
        <>
          {/* The button says where the game goes from here. */}
          <Button
            label={endsGame ? t.game.final : nextRound === thisRound ? t.game.confirm : nextRound}
            iconAfter={endsGame ? 'end' : nextRound === thisRound ? 'check' : 'next'}
            onPress={onConfirm}
          />
          {candidates.length > 0 &&
            (choosingWinner ? (
              <View style={styles.candidates}>
                {candidates.map(player => (
                  <Button
                    key={player}
                    label={playerName(game, player, t)}
                    icon="plus"
                    variant="secondary"
                    onPress={() => onAddWinner(player)}
                    style={styles.candidate}
                  />
                ))}
              </View>
            ) : (
              <Button
                label={wins.length > 1 ? t.game.tripleRon : t.game.doubleRon}
                icon="plus"
                variant="secondary"
                onPress={() => setChoosingWinner(true)}
              />
            ))}
        </>
      }
    >
      <Section>
        <View>
          {deltas.map((delta, player) => (
            <View key={player} style={[styles.row, player > 0 && styles.divider]}>
              <WindBadge wind={seatWind(player, before)} />
              <Text style={styles.name} numberOfLines={1}>
                {playerName(game, player, t)}
              </Text>
              {delta !== 0 && (
                <Text style={[styles.delta, delta > 0 ? styles.gain : styles.loss]}>
                  {formatDelta(delta)}
                </Text>
              )}
              <Text style={styles.score}>{formatPoints(after.scores[player])}</Text>
            </View>
          ))}
        </View>
      </Section>

      {wins.map(
        win =>
          win.hand && (
            <Section key={win.player}>
              {wins.length > 1 && <PlayerTag game={game} table={before} player={win.player} />}
              <WinDetails hand={win.hand} />
            </Section>
          )
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8 },
  win: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  value: { alignItems: 'center' },
  points: { fontFamily: Fonts.display, fontSize: 68, lineHeight: 72, color: Colors.onFelt },
  valueLabel: { fontFamily: Fonts.strong, fontSize: 18, color: Colors.onFelt },
  candidates: { flexDirection: 'row', gap: 10 },
  candidate: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  name: { flex: 1, minWidth: 0, fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  delta: { fontFamily: Fonts.strong, fontSize: 17 },
  gain: { color: Colors.felt },
  loss: { color: Colors.red },
  score: {
    minWidth: 78,
    fontFamily: Fonts.display,
    fontSize: 25,
    color: Colors.ink,
    textAlign: 'right',
  },
});
