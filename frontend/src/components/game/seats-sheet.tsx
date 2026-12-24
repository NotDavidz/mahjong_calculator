import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Sheet } from '@/components/sheet';
import { WindBadge } from '@/components/wind-badge';
import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { playerName } from '@/lib/describe-game';
import { seatWind, type Game, type Table } from '@/lib/game';
import { moveGap, turnSeats, type Seats } from '@/lib/seats';

type Props = {
  game: Game;
  table: Table;
  seats: Seats;
  onChange: (seats: Seats) => void;
  onClose: () => void;
};

/** A small table for matching the screen to where everyone sits. */
export const SeatsSheet = ({ game, table, seats, onChange, onClose }: Props) => {
  const { t } = useLocale();
  const hasGap = seats.includes(null);

  const side = (index: number) => {
    const player = seats[index];
    if (player === null) {
      return (
        <View style={[styles.seat, styles.empty]}>
          <Icon name="seat" color={Colors.inkMuted} />
        </View>
      );
    }
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={playerName(game, player, t)}
        accessibilityHint={hasGap ? t.game.emptySeat : undefined}
        disabled={!hasGap}
        onPress={() => onChange(moveGap(seats, index))}
        style={styles.seat}
      >
        <WindBadge wind={seatWind(player, table)} size={26} />
        <Text style={styles.name} numberOfLines={1}>
          {playerName(game, player, t)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Sheet title={t.game.seats} onClose={onClose}>
      {hasGap && <Text style={styles.hint}>{t.game.emptySeat}</Text>}
      <View style={styles.table}>
        {side(2)}
        <View style={styles.middle}>
          {side(3)}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={t.game.turnSeats}
            onPress={() => onChange(turnSeats(seats))}
            style={styles.turn}
          >
            <Icon name="turn" color={Colors.onFelt} size={28} />
          </TouchableOpacity>
          {side(1)}
        </View>
        {side(0)}
      </View>
      <Button label={t.game.done} onPress={onClose} />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  hint: { fontFamily: Fonts.body, fontSize: 15, color: Colors.inkMuted },
  table: { alignItems: 'center', gap: 10, paddingVertical: 6 },
  middle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  seat: {
    width: 104,
    height: 72,
    paddingHorizontal: 6,
    gap: 4,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.control,
  },
  empty: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.inkMuted,
  },
  name: { maxWidth: '100%', fontFamily: Fonts.strong, fontSize: 15, color: Colors.ink },
  turn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.felt,
  },
});
