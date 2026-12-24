import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen, Section } from '@/components/screen';
import { Sunburst } from '@/components/sunburst';
import { Colors, Fonts, TierColors } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import {
  describeRound,
  formatDelta,
  playerName,
  roundLabelWithHonba,
  valueLabel,
} from '@/lib/describe-game';
import { basePoints, seatWind, winDeltas, type Game, type RoundResult } from '@/lib/game';
import { formatPoints, getScoreTier } from '@/lib/scoring';
import { WinDetails } from './win-details';
import { WindBadge } from './wind-badge';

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

  return (
    <Screen
      {...lang}
      title={roundLabelWithHonba(before, t)}
      backLabel={t.back}
      onBack={onBack}
      heroColor={TierColors[tier ?? 'normal']}
      hero={
        <View style={styles.hero}>
          {tier && <Sunburst />}
          <Text style={styles.outcome}>{describeRound(round, game, t)}</Text>
          {wins.map(win => (
            <View key={win.player} style={styles.win}>
              <Text style={styles.points}>
                {formatPoints(winDeltas(win, win.player, from, before, 0)[win.player])}
              </Text>
              <Text style={styles.value}>
                {wins.length > 1 && `${playerName(game, win.player, t)}: `}
                {valueLabel(win, t)}
              </Text>
            </View>
          ))}
        </View>
      }
      footer={
        <>
          <Button label={t.game.confirm} onPress={onConfirm} />
          {candidates.length > 0 && (
            <View style={styles.candidates}>
              {candidates.map(player => (
                <Button
                  key={player}
                  label={t.game.alsoWon(playerName(game, player, t))}
                  variant="secondary"
                  onPress={() => onAddWinner(player)}
                  style={styles.candidate}
                />
              ))}
            </View>
          )}
        </>
      }
    >
      <Section
        title={t.game.points}
        aside={endsGame ? t.game.lastRound : t.game.next(roundLabelWithHonba(after, t))}
      >
        <View>
          {deltas.map((delta, player) => (
            <View key={player} style={[styles.row, player > 0 && styles.divider]}>
              <WindBadge wind={seatWind(player, before)} />
              <Text style={styles.name} numberOfLines={1}>
                {playerName(game, player, t)}
              </Text>
              <Text style={[styles.delta, delta > 0 && styles.gain, delta < 0 && styles.loss]}>
                {formatDelta(delta)}
              </Text>
              <Text style={styles.score}>{formatPoints(after.scores[player])}</Text>
            </View>
          ))}
        </View>
      </Section>

      {wins.map(
        win =>
          win.hand && (
            <Section key={win.player} title={playerName(game, win.player, t)}>
              <WinDetails hand={win.hand} />
            </Section>
          )
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 6 },
  outcome: { fontFamily: Fonts.strong, fontSize: 19, color: Colors.onFelt, textAlign: 'center' },
  win: { alignItems: 'center' },
  points: { fontFamily: Fonts.display, fontSize: 64, lineHeight: 68, color: Colors.onFelt },
  value: { fontFamily: Fonts.strong, fontSize: 17, color: Colors.onFelt },
  candidates: { flexDirection: 'row', gap: 10 },
  candidate: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  name: { flex: 1, minWidth: 0, fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  delta: { fontFamily: Fonts.strong, fontSize: 16, color: Colors.inkMuted },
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
