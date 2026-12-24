import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { ChoiceChips } from '@/components/choice-chips';
import { Sheet } from '@/components/sheet';
import { Stick } from '@/components/stick';
import { WindBadge } from '@/components/wind-badge';
import { useLocale } from '@/i18n/locale';
import { playerName } from '@/lib/describe-game';
import { seatWind, type Game, type Round, type Table } from '@/lib/game';

type Props = { game: Game; table: Table; onDone: (round: Round) => void; onClose: () => void };

const toggle = (players: number[], player: number) =>
  players.includes(player) ? players.filter(p => p !== player) : [...players, player].sort();

export const DrawSheet = ({ game, table, onDone, onClose }: Props) => {
  const { t } = useLocale();
  const { riichi } = game;
  // Anyone in riichi has to be tenpai.
  const [tenpai, setTenpai] = useState(riichi);
  const [nagashi, setNagashi] = useState<number[]>([]);
  const [showNagashi, setShowNagashi] = useState(false);

  const players = game.names.map((_, player) => ({
    value: player,
    label: playerName(game, player, t),
    accessory: <WindBadge wind={seatWind(player, table)} size={26} />,
  }));

  return (
    <Sheet title={t.game.tenpai} onClose={onClose}>
      <ChoiceChips
        label={t.game.tenpai}
        hideLabel
        inPairs
        options={players.map(option =>
          riichi.includes(option.value)
            ? { ...option, locked: true, accessory: <Stick kind="riichi" width={30} /> }
            : option
        )}
        isSelected={player => tenpai.includes(player)}
        onPress={player => setTenpai(toggle(tenpai, player))}
      />
      {showNagashi && (
        <ChoiceChips
          label={t.game.nagashi}
          inPairs
          options={players}
          isSelected={player => nagashi.includes(player)}
          onPress={player => setNagashi(toggle(nagashi, player))}
        />
      )}
      <Button
        label={t.confirmButton}
        onPress={() => onDone({ type: 'draw', riichi, tenpai, nagashi })}
      />
      <View style={styles.pair}>
        {!showNagashi && (
          <Button
            label={t.game.nagashi}
            variant="secondary"
            onPress={() => setShowNagashi(true)}
            style={styles.half}
          />
        )}
        <Button
          label={t.game.abort}
          variant="secondary"
          onPress={() => onDone({ type: 'abort', riichi })}
          style={styles.half}
        />
      </View>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
