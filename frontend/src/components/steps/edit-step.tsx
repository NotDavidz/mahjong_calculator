import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { NavigationRow } from '@/components/navigation-row';
import { TileIcon } from '@/components/tile-icon';
import { MeldPickerModal, TilePickerModal } from '@/components/tile-picker-modal';
import { Colors } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import { meldDisplayTiles } from '@/lib/tiles';
import type { Meld } from '@/types';

type Props = {
  t: Translation;
  hand: string[];
  melds: Meld[];
  onChangeHand: (hand: string[]) => void;
  onChangeMelds: (melds: Meld[]) => void;
  onBack: () => void;
  onNext: () => void;
};

const without = <T,>(items: T[], index: number) => items.filter((_, i) => i !== index);

const AddButton = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={label}
    activeOpacity={0.7}
    onPress={onPress}
    style={styles.add}
  >
    <Text style={styles.addText}>+</Text>
  </TouchableOpacity>
);

export const EditStep = ({
  t,
  hand,
  melds,
  onChangeHand,
  onChangeMelds,
  onBack,
  onNext,
}: Props) => {
  const [picker, setPicker] = useState<'tile' | 'meld' | null>(null);
  const closePicker = () => setPicker(null);

  return (
    <View>
      <Text style={styles.title}>{t.confirmHand}</Text>
      <Text style={styles.subtext}>{t.tapTileToDelete}</Text>
      <View style={styles.hand}>
        {hand.map((tile, index) => (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityLabel={tile}
            activeOpacity={0.6}
            onPress={() => onChangeHand(without(hand, index))}
            style={styles.tile}
          >
            <TileIcon name={tile} />
          </TouchableOpacity>
        ))}
        <AddButton label={t.selectTile} onPress={() => setPicker('tile')} />
      </View>

      <Text style={[styles.title, styles.meldsTitle]}>{t.confirmMelds}</Text>
      <Text style={styles.subtext}>{t.tapMeldToDelete}</Text>
      <View style={styles.melds}>
        {melds.map((meld, index) => (
          <TouchableOpacity
            key={index}
            accessibilityRole="button"
            accessibilityLabel={meldDisplayTiles(meld).join(' ')}
            activeOpacity={0.6}
            onPress={() => onChangeMelds(without(melds, index))}
            style={styles.meld}
          >
            {meldDisplayTiles(meld).map((tile, i) => (
              <View key={i} style={styles.tile}>
                <TileIcon name={tile} />
              </View>
            ))}
          </TouchableOpacity>
        ))}
        <AddButton label={t.selectMeld} onPress={() => setPicker('meld')} />
      </View>

      <NavigationRow
        backLabel={t.back}
        nextLabel={t.confirmButton}
        onBack={onBack}
        onNext={onNext}
      />

      {picker === 'tile' && (
        <TilePickerModal
          t={t}
          onClose={closePicker}
          onSelect={tile => {
            onChangeHand([...hand, tile]);
            closePicker();
          }}
        />
      )}
      {picker === 'meld' && (
        <MeldPickerModal
          t={t}
          onClose={closePicker}
          onSelect={meld => {
            onChangeMelds([...melds, meld]);
            closePicker();
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  title: { color: Colors.accent, fontSize: 20, fontWeight: '700', marginBottom: 6 },
  meldsTitle: { marginTop: 30 },
  subtext: { color: Colors.textMuted, fontSize: 13, marginBottom: 15 },
  hand: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tile: { margin: 3 },
  melds: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  meld: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    padding: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  add: {
    width: 36,
    height: 48,
    margin: 3,
    backgroundColor: Colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  addText: { color: Colors.white, fontSize: 24, fontWeight: 'bold' },
});
