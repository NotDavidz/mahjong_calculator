import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { Icon } from './icon';
import { SettingRow } from './setting-row';
import { Tile } from './tile';

export const MAX_INDICATORS = 5;
const TILE_WIDTH = 32;

type Props = {
  label: string;
  tiles: string[];
  removeHint: string;
  onAdd: () => void;
  onChange: (tiles: string[]) => void;
};

/** Dora indicators. Tapping one removes it. */
export const DoraRow = ({ label, tiles, removeHint, onAdd, onChange }: Props) => (
  <SettingRow label={label}>
    <View style={styles.tiles}>
      {tiles.map((tile, index) => (
        <Tile
          key={index}
          name={tile}
          width={TILE_WIDTH}
          hint={removeHint}
          onPress={() => onChange(tiles.filter((_, i) => i !== index))}
        />
      ))}
      {tiles.length < MAX_INDICATORS && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`${label} +`}
          onPress={onAdd}
          style={styles.add}
        >
          <Icon name="plus" color={Colors.inkMuted} />
        </TouchableOpacity>
      )}
    </View>
  </SettingRow>
);

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  add: {
    width: 44,
    height: 48,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
