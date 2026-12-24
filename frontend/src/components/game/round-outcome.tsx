import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Stick } from '@/components/stick';
import { WindBadge } from '@/components/wind-badge';
import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { describeRound, playerName, roundLabel } from '@/lib/describe-game';
import { seatWind, type Game, type Round, type Table } from '@/lib/game';

type Tone = { onFelt?: boolean };

type TagProps = Tone & { game: Game; table: Table; player: number };

/** A player's wind and name. */
export const PlayerTag = ({ game, table, player, onFelt }: TagProps) => {
  const { t } = useLocale();
  return (
    <View style={styles.tag}>
      <WindBadge wind={seatWind(player, table)} size={28} />
      <Text style={[styles.name, onFelt && styles.onFelt]} numberOfLines={1}>
        {playerName(game, player, t)}
      </Text>
    </View>
  );
};

type FlowProps = Tone & {
  game: Game;
  table: Table;
  winners: number[];
  /** Null if everyone else pays, undefined if not known yet. */
  from: number | null | undefined;
};

/** Who pays whom: the discarder, or everyone else, then an arrow to the winner. */
export const WinFlow = ({ game, table, winners, from, onFelt }: FlowProps) => (
  <View style={styles.flow}>
    {from === undefined ? (
      <View style={[styles.unknown, onFelt && styles.unknownOnFelt]} />
    ) : from === null ? (
      <View style={styles.badges}>
        {[...table.scores.keys()]
          .filter(player => !winners.includes(player))
          .map(player => (
            <WindBadge key={player} wind={seatWind(player, table)} size={28} />
          ))}
      </View>
    ) : (
      <PlayerTag game={game} table={table} player={from} onFelt={onFelt} />
    )}
    <Icon name="next" color={onFelt ? Colors.selected : Colors.red} size={24} />
    {winners.map(player => (
      <PlayerTag key={player} game={game} table={table} player={player} onFelt={onFelt} />
    ))}
  </View>
);

type OutcomeProps = Tone & { game: Game; round: Round; table: Table };

/** What happened in a round. A picture where one is clear, and words for the rest. */
export const RoundOutcome = ({ game, round, table, onFelt }: OutcomeProps) => {
  const { t } = useLocale();
  const label = describeRound(round, game, t);

  if (round.type === 'win') {
    return (
      <View accessible accessibilityLabel={label} style={styles.outcome}>
        <WinFlow
          game={game}
          table={table}
          winners={round.wins.map(win => win.player)}
          from={round.from}
          onFelt={onFelt}
        />
      </View>
    );
  }
  if (round.type === 'penalty') {
    return (
      <View accessible accessibilityLabel={label} style={styles.flow}>
        <Icon name="warning" color={onFelt ? Colors.selected : Colors.red} />
        <PlayerTag game={game} table={table} player={round.player} onFelt={onFelt} />
      </View>
    );
  }
  return <Text style={[styles.words, onFelt && styles.onFelt]}>{label}</Text>;
};

type RoundNameProps = { table: Table };

/** E.g. "East 2", followed by a honba stick and how many there are. */
export const RoundName = ({ table }: RoundNameProps) => {
  const { t } = useLocale();
  return (
    <View style={styles.tag}>
      <Text style={styles.name}>{roundLabel(table, t)}</Text>
      {table.honba > 0 && (
        <View
          accessible
          accessibilityLabel={`${t.honba} ${table.honba}`}
          style={styles.tag}
        >
          <Stick kind="honba" width={34} />
          <Text style={styles.name}>{table.honba}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  tag: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 1, minWidth: 0 },
  name: { flexShrink: 1, fontFamily: Fonts.strong, fontSize: 17, color: Colors.ink },
  outcome: { maxWidth: '100%' },
  words: { fontFamily: Fonts.strong, fontSize: 17, lineHeight: 28, color: Colors.ink },
  onFelt: { color: Colors.onFelt },
  // Long names are cut short, so that the arrow stays between the players.
  flow: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: '100%' },
  badges: { flexDirection: 'row', gap: 4 },
  unknown: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.inkMuted,
  },
  unknownOnFelt: { borderColor: Colors.onFeltMuted },
});
