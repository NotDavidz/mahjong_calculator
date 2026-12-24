import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { Sheet } from '@/components/sheet';
import { SlowHint } from '@/components/slow-hint';
import type { HandSource } from '@/hooks/use-hand-flow';
import { useLocale } from '@/i18n/locale';
import { playerName } from '@/lib/describe-game';
import { possibleFu, winDeltas, type Game, type HandValue, type Table } from '@/lib/game';
import { formatPoints } from '@/lib/scoring';
import { ChoiceChips } from './choice-chips';

/** Undefined until chosen; null is a tsumo. */
type Source = number | null | undefined;

const LIMITS = [
  { key: 'mangan', han: 5, yakuman: 0 },
  { key: 'haneman', han: 6, yakuman: 0 },
  { key: 'baiman', han: 8, yakuman: 0 },
  { key: 'sanbaiman', han: 11, yakuman: 0 },
  { key: 'yakuman', han: 13, yakuman: 1 },
] as const;

type Props = {
  game: Game;
  table: Table;
  player: number;
  /** Where the winning tile came from, if it is already known. */
  from: Source;
  /** Another player has already won off the same discard, so `from` is settled. */
  isSecondWinner: boolean;
  loading: boolean;
  notice: string | null;
  onChooseFrom: (from: number | null) => void;
  onEnterTiles: (source: HandSource) => void;
  onEnterValue: (value: HandValue) => void;
  onClose: () => void;
};

export const WinSheet = ({
  game,
  table,
  player,
  from,
  isSecondWinner,
  loading,
  notice,
  onChooseFrom,
  onEnterTiles,
  onEnterValue,
  onClose,
}: Props) => {
  const { t } = useLocale();
  const [byValue, setByValue] = useState(false);
  const name = (index: number) => playerName(game, index, t);
  const others = [...table.scores.keys()].filter(other => other !== player);

  return (
    <Sheet title={t.game.wins(name(player))} onClose={onClose}>
      {!isSecondWinner && (
        <ChoiceChips<number | null>
          label={t.game.howWon}
          options={[
            { value: null, label: t.game.selfDrawn, locked: loading },
            ...others.map(other => ({
              value: other,
              label: t.game.from(name(other)),
              locked: loading,
            })),
          ]}
          isSelected={value => value === from}
          onPress={onChooseFrom}
        />
      )}
      {notice && <Notice message={notice} />}

      {byValue && from !== undefined ? (
        <ValuePicker
          key={String(from)}
          isTsumo={from === null}
          total={value => winDeltas(value, player, from, table, 0)[player]}
          onDone={onEnterValue}
        />
      ) : (
        <>
          <Button
            label={loading ? t.analyzing : t.scanWithCamera}
            icon="camera"
            loading={loading}
            disabled={from === undefined}
            onPress={() => onEnterTiles('camera')}
          />
          <View style={styles.pair}>
            <Button
              label={t.uploadFromGallery}
              variant="secondary"
              disabled={loading || from === undefined}
              onPress={() => onEnterTiles('photo')}
              style={styles.half}
            />
            <Button
              label={t.enterManually}
              variant="secondary"
              disabled={loading || from === undefined}
              onPress={() => onEnterTiles('manual')}
              style={styles.half}
            />
          </View>
          <Button
            label={t.game.enterValue}
            variant="secondary"
            disabled={loading || from === undefined}
            onPress={() => setByValue(true)}
          />
          {loading && <SlowHint message={t.slowServer} />}
        </>
      )}
    </Sheet>
  );
};

type ValuePickerProps = {
  isTsumo: boolean;
  total: (value: HandValue) => number;
  onDone: (value: HandValue) => void;
};

/** For when the players already know what the hand is worth. */
const ValuePicker = ({ isTsumo, total, onDone }: ValuePickerProps) => {
  const { t } = useLocale();
  const [han, setHan] = useState(1);
  const [fu, setFu] = useState(30);

  const fuOptions = possibleFu(han, isTsumo);
  const limit = LIMITS.find(option => option.han === han);
  const value: HandValue = {
    han,
    fu: fuOptions.length === 0 || fuOptions.includes(fu) ? fu : 30,
    yakuman: limit?.yakuman ?? 0,
  };

  return (
    <>
      <ChoiceChips
        label={t.han}
        options={[
          ...[1, 2, 3, 4].map(n => ({ value: n, label: String(n) })),
          ...LIMITS.map(option => ({ value: option.han as number, label: t.tiers[option.key] })),
        ]}
        isSelected={option => option === han}
        onPress={setHan}
      />
      {fuOptions.length > 0 && (
        <ChoiceChips
          label={t.fu}
          options={fuOptions.map(n => ({ value: n, label: String(n) }))}
          isSelected={option => option === value.fu}
          onPress={setFu}
        />
      )}
      <Button
        label={t.game.useValue(formatPoints(total(value)))}
        onPress={() => onDone(value)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
