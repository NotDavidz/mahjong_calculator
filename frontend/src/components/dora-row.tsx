import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { Icon } from './icon';
import { Tile } from './tile';

const MAX_INDICATORS = 5;
const TILE_WIDTH = 38;

type Props = {
  label: string;
  tiles: string[];
  removeHint: string;
  onAdd: () => void;
  onChange: (tiles: string[]) => void;
};

/** Dora indicators. Tapping one removes it. */
export const DoraRow = ({ label, tiles, removeHint, onAdd, onChange }: Props) => (
  <View style={styles.container}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.row}>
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
  </View>
);

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontFamily: Fonts.body, fontSize: 15, color: Colors.inkMuted },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  add: {
    width: 44,
    height: 57,
    borderRadius: 8,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
