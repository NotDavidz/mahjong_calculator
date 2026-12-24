import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { ChoiceChips } from '@/components/choice-chips';
import { SwitchRow } from '@/components/setting-row';
import { Sheet } from '@/components/sheet';
import { WindBadge } from '@/components/wind-badge';
import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { formatDelta, playerName, roundLabelWithHonba } from '@/lib/describe-game';
import { seatWind, type Game, type Round, type RoundResult, type Table } from '@/lib/game';
import { RoundOutcome } from './round-outcome';

type MoreProps = {
  facePlayers: boolean;
  onChangeFacePlayers: (value: boolean) => void;
  onSeats: () => void;
  onAdjust: () => void;
  onPenalty: () => void;
  onEnd: () => void;
  onOpenRules: () => void;
  onClose: () => void;
};

export const MoreSheet = ({
  facePlayers,
  onChangeFacePlayers,
  onSeats,
  onAdjust,
  onPenalty,
  onEnd,
  onOpenRules,
  onClose,
}: MoreProps) => {
  const { t } = useLocale();
  return (
    <Sheet title={t.game.more} onClose={onClose}>
      <SwitchRow
        label={t.game.facePlayers}
        value={facePlayers}
        onChange={onChangeFacePlayers}
      />
      <Button label={t.guide.title} icon="rules" variant="secondary" onPress={onOpenRules} />
      <Button label={t.game.seats} icon="seat" variant="secondary" onPress={onSeats} />
      <Button label={t.game.adjust} icon="edit" variant="secondary" onPress={onAdjust} />
      <Button label={t.game.penalty} icon="warning" variant="secondary" onPress={onPenalty} />
      <Button label={t.game.end} icon="end" variant="secondary" onPress={onEnd} />
    </Sheet>
  );
};

type PenaltyProps = {
  game: Game;
  table: Table;
  onDone: (round: Round) => void;
  onClose: () => void;
};

export const PenaltySheet = ({ game, table, onDone, onClose }: PenaltyProps) => {
  const { t } = useLocale();
  return (
    <Sheet title={t.game.penalty} onClose={onClose}>
      <ChoiceChips
        label={t.game.penalty}
        hideLabel
        inPairs
        hint={t.game.penaltyHint}
        options={game.names.map((_, player) => ({
          value: player,
          label: playerName(game, player, t),
          accessory: <WindBadge wind={seatWind(player, table)} size={26} />,
        }))}
        isSelected={() => false}
        onPress={player => onDone({ type: 'penalty', player })}
      />
    </Sheet>
  );
};

type AdjustProps = {
  game: Game;
  table: Table;
  onDone: (round: Round) => void;
  onClose: () => void;
};

export const AdjustSheet = ({ game, table, onDone, onClose }: AdjustProps) => {
  const { t } = useLocale();
  const [texts, setTexts] = useState(table.scores.map(String));

  const deltas = texts.map((text, i) =>
    /^-?\d{1,7}$/.test(text.trim()) ? Number(text) - table.scores[i] : NaN
  );
  const isValid = deltas.every(delta => delta % 100 === 0) && deltas.some(delta => delta !== 0);
  const sum = deltas.reduce((a, b) => a + b, 0);

  return (
    <Sheet title={t.game.adjust} onClose={onClose}>
      {texts.map((text, player) => (
        <View key={player} style={styles.row}>
          <WindBadge wind={seatWind(player, table)} />
          <Text style={styles.name} numberOfLines={1}>
            {playerName(game, player, t)}
          </Text>
          <TextInput
            accessibilityLabel={playerName(game, player, t)}
            value={text}
            keyboardType="numbers-and-punctuation"
            selectTextOnFocus
            onChangeText={next => setTexts(texts.map((old, i) => (i === player ? next : old)))}
            style={styles.input}
          />
        </View>
      ))}
      {isValid && sum !== 0 && (
        <Text style={styles.hint}>{t.game.adjustSum(formatDelta(sum))}</Text>
      )}
      <Button
        label={t.game.save}
        disabled={!isValid}
        onPress={() => onDone({ type: 'adjust', deltas })}
      />
    </Sheet>
  );
};

type UndoProps = { game: Game; last: RoundResult; onUndo: () => void; onClose: () => void };

export const UndoSheet = ({ game, last, onUndo, onClose }: UndoProps) => {
  const { t } = useLocale();
  return (
    <Sheet title={t.game.undoTitle(roundLabelWithHonba(last.before, t))} onClose={onClose}>
      <RoundOutcome game={game} round={last.round} table={last.before} />
      <Button label={t.game.undoRound} icon="undo" onPress={onUndo} />
      <Button label={t.cancel} variant="secondary" onPress={onClose} />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  hint: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 20, color: Colors.inkMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1, fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  input: {
    width: 140,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: Colors.control,
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.ink,
    textAlign: 'right',
  },
});
