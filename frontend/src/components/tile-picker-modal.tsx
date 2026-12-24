import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, MAX_CONTENT_WIDTH } from '@/constants/theme';
import type { Translation } from '@/i18n/translations';
import { ALL_TILES, meldFromTile, meldTiles } from '@/lib/tiles';
import type { Meld, MeldChoice } from '@/types';
import { Button } from './button';
import { SegmentedControl } from './segmented-control';
import { TileIcon } from './tile-icon';

const MELD_CHOICES: MeldChoice[] = ['pon', 'chi', 'kan', 'ankan'];

type SheetProps = {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
};

const Sheet = ({ title, closeLabel, onClose, children }: SheetProps) => (
  <Modal visible transparent animationType="slide" onRequestClose={onClose}>
    <View style={styles.overlay}>
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>{title}</Text>
        {children}
        <Button label={closeLabel} variant="danger" onPress={onClose} style={styles.close} />
      </View>
    </View>
  </Modal>
);

const TileGrid = ({ onSelect }: { onSelect: (tile: string) => void }) => (
  <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
    {ALL_TILES.map(tile => (
      <TouchableOpacity
        key={tile}
        accessibilityRole="button"
        accessibilityLabel={tile}
        onPress={() => onSelect(tile)}
        style={styles.tile}
      >
        <TileIcon name={tile} width={42} height={58} />
      </TouchableOpacity>
    ))}
  </ScrollView>
);

type TilePickerProps = { t: Translation; onSelect: (tile: string) => void; onClose: () => void };

export const TilePickerModal = ({ t, onSelect, onClose }: TilePickerProps) => (
  <Sheet title={t.selectTile} closeLabel={t.cancel} onClose={onClose}>
    <TileGrid onSelect={onSelect} />
  </Sheet>
);

type MeldPickerProps = { t: Translation; onSelect: (meld: Meld) => void; onClose: () => void };

export const MeldPickerModal = ({ t, onSelect, onClose }: MeldPickerProps) => {
  const [type, setType] = useState<MeldChoice>('pon');
  const [redFiveOptions, setRedFiveOptions] = useState<Meld[] | null>(null);

  const selectTile = (tile: string) => {
    const picked = meldFromTile(type, tile);
    if ('meld' in picked) onSelect(picked.meld);
    else if ('error' in picked) alert(t.errors[picked.error]);
    else setRedFiveOptions(picked.redFiveOptions);
  };

  if (redFiveOptions) {
    return (
      <Sheet
        title={t.selectRedFiveChi}
        closeLabel={t.back}
        onClose={() => setRedFiveOptions(null)}
      >
        {redFiveOptions.map(meld => (
          <TouchableOpacity
            key={meld.tiles}
            accessibilityRole="button"
            accessibilityLabel={meldTiles(meld).join(' ')}
            onPress={() => onSelect(meld)}
            style={styles.redFiveOption}
          >
            {meldTiles(meld).map(tile => (
              <TileIcon key={tile} name={tile} width={42} height={58} />
            ))}
          </TouchableOpacity>
        ))}
      </Sheet>
    );
  }

  return (
    <Sheet title={t.selectMeld} closeLabel={t.cancel} onClose={onClose}>
      <View style={styles.meldType}>
        <SegmentedControl
          options={MELD_CHOICES.map(value => ({ value, label: t.meldTypes[value] }))}
          value={type}
          onChange={setType}
        />
      </View>
      <TileGrid onSelect={selectTile} />
    </Sheet>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    height: '85%',
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  handle: {
    width: 50,
    height: 5,
    backgroundColor: Colors.handle,
    borderRadius: 3,
    marginTop: 15,
    marginBottom: 20,
  },
  title: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 25,
  },
  meldType: { width: '100%', marginBottom: 20 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 20,
  },
  tile: { margin: 3 },
  redFiveOption: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    width: '85%',
    backgroundColor: Colors.background,
    paddingVertical: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 15,
  },
  close: { width: '100%', marginTop: 'auto' },
});
