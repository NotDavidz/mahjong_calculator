import { StyleSheet, View } from 'react-native';

import { MAX_INDICATORS } from '@/components/dora-row';
import { Tile } from '@/components/tile';
import { TileSheet } from '@/components/tile-sheet';
import { useLocale } from '@/i18n/locale';
import type { GameMode } from '@/types';

type Props = {
  mode: GameMode;
  dora: string[];
  onChange: (dora: string[]) => void;
  onClose: () => void;
};

/** The dora indicators on the table. Tapping one takes it away. */
export const DoraSheet = ({ mode, dora, onChange, onClose }: Props) => {
  const { t } = useLocale();
  return (
    <TileSheet
      t={t}
      title={t.doraIndicators}
      mode={mode}
      used={dora}
      closeLabel={t.game.done}
      onSelect={tile => {
        if (dora.length >= MAX_INDICATORS) return;
        onChange([...dora, tile]);
        onClose();
      }}
      onClose={onClose}
    >
      {dora.length > 0 && (
        <View style={styles.tiles}>
          {dora.map((tile, index) => (
            <Tile
              key={index}
              name={tile}
              width={40}
              hint={t.tapToRemove}
              onPress={() => onChange(dora.filter((_, i) => i !== index))}
            />
          ))}
        </View>
      )}
    </TileSheet>
  );
};

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: 6 },
});
