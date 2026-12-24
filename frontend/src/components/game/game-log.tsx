import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Section } from '@/components/screen';
import { WinDetails } from '@/components/win-details';
import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import {
  formatDelta,
  playerName,
  valueLabel,
} from '@/lib/describe-game';
import { getStandings, type Game, type Replay, type RoundResult } from '@/lib/game';
import { formatPoints } from '@/lib/scoring';
import { RoundName, RoundOutcome } from './round-outcome';

type Props = { game: Game; replay: Replay };

/** The standings and every round. Rounds with a scanned hand open to show it. */
export const GameLog = ({ game, replay: { results, table, isOver } }: Props) => {
  const { t } = useLocale();
  const [openRound, setOpenRound] = useState<number | null>(null);

  return (
    <>
      <Section title={isOver ? t.game.final : t.game.standings} aside={t.modes[game.rules.mode].name}>
        <View>
          {getStandings(table, game.rules).map(({ player, score, final }, rank) => (
            <View key={player} style={[styles.standing, rank > 0 && styles.divider]}>
              <Text style={[styles.rank, rank === 0 && styles.first]}>{rank + 1}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {playerName(game, player, t)}
              </Text>
              <Text style={styles.score}>{formatPoints(score)}</Text>
              {isOver && (
                <Text style={[styles.final, final > 0 && styles.gain, final < 0 && styles.loss]}>
                  {final > 0 && '+'}
                  {final.toFixed(1)}
                </Text>
              )}
            </View>
          ))}
        </View>
      </Section>

      <Section title={t.game.log}>
        {results.length === 0 ? (
          <Text style={styles.outcome}>{t.game.noRounds}</Text>
        ) : (
          <View>
            <View style={styles.columns}>
              {game.names.map((_, player) => (
                <Text key={player} style={styles.columnName} numberOfLines={1}>
                  {playerName(game, player, t)}
                </Text>
              ))}
            </View>
            {results.map((result, index) => (
              <RoundRow
                key={index}
                game={game}
                result={result}
                isOpen={openRound === index}
                onToggle={() => setOpenRound(openRound === index ? null : index)}
              />
            ))}
          </View>
        )}
      </Section>
    </>
  );
};

type RoundRowProps = {
  game: Game;
  result: RoundResult;
  isOpen: boolean;
  onToggle: () => void;
};

const RoundRow = ({ game, result: { round, before, deltas }, isOpen, onToggle }: RoundRowProps) => {
  const { t } = useLocale();
  const wins = round.type === 'win' ? round.wins : [];
  const canOpen = wins.some(win => win.hand);

  return (
    <View style={styles.round}>
      <TouchableOpacity
        accessibilityRole="button"
        aria-expanded={isOpen}
        aria-disabled={!canOpen}
        disabled={!canOpen}
        onPress={onToggle}
        style={styles.roundButton}
      >
        <View style={styles.roundHeader}>
          <View style={styles.roundName}>
            <RoundName table={before} />
          </View>
          <Text style={styles.outcome}>{wins.map(win => valueLabel(win, t)).join(' + ')}</Text>
          {canOpen && (
            <View style={isOpen && styles.flipped}>
              <Icon name="expand" color={Colors.inkMuted} size={18} />
            </View>
          )}
        </View>
        <RoundOutcome game={game} round={round} table={before} />
        <View style={styles.columns}>
          {deltas.map((delta, player) => (
            <Text
              key={player}
              style={[styles.delta, delta > 0 && styles.gain, delta < 0 && styles.loss]}
              numberOfLines={1}
            >
              {delta !== 0 && formatDelta(delta)}
            </Text>
          ))}
        </View>
      </TouchableOpacity>
      {isOpen && wins.map(win => win.hand && <WinDetails key={win.player} hand={win.hand} />)}
    </View>
  );
};

const styles = StyleSheet.create({
  standing: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50 },
  divider: { borderTopWidth: 1, borderTopColor: Colors.line },
  rank: { width: 20, fontFamily: Fonts.display, fontSize: 24, color: Colors.inkMuted },
  first: { color: Colors.red },
  name: { flex: 1, minWidth: 0, fontFamily: Fonts.strong, fontSize: 17, color: Colors.ink },
  score: { fontFamily: Fonts.display, fontSize: 24, color: Colors.ink },
  final: {
    minWidth: 56,
    fontFamily: Fonts.strong,
    fontSize: 16,
    color: Colors.inkMuted,
    textAlign: 'right',
  },
  gain: { color: Colors.felt },
  loss: { color: Colors.red },
  columns: { flexDirection: 'row', gap: 6 },
  columnName: { flex: 1, fontFamily: Fonts.body, fontSize: 14, color: Colors.inkMuted },
  round: { borderTopWidth: 1, borderTopColor: Colors.line, marginTop: 10, gap: 10 },
  roundButton: { paddingTop: 12, gap: 8 },
  roundHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  roundName: { flex: 1, alignItems: 'flex-start' },
  outcome: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 20, color: Colors.inkMuted },
  delta: { flex: 1, fontFamily: Fonts.strong, fontSize: 15, color: Colors.inkMuted },
  flipped: { transform: [{ rotate: '180deg' }] },
});
