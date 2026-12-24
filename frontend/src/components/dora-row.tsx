import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { TileIcon } from './tile-icon';

type Props = {
  label: string;
  tiles: string[];
  onAdd: () => void;
  onChange: (tiles: string[]) => void;
};

/** Dora indicators. Tapping one removes it. */
export const DoraRow = ({ label, tiles, onAdd, onChange }: Props) => (
  <View style={styles.section}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.row}>
      {tiles.map((tile, index) => (
        <TouchableOpacity
          key={index}
          accessibilityRole="button"
          accessibilityLabel={tile}
          onPress={() => onChange(tiles.filter((_, i) => i !== index))}
          style={styles.tile}
        >
          <TileIcon name={tile} width={30} height={40} />
        </TouchableOpacity>
      ))}
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${label} +`}
        onPress={onAdd}
        style={styles.add}
      >
        <Text style={styles.addText}>+</Text>
      </TouchableOpacity>
    </View>
  </View>
);

const styles = StyleSheet.create({
  section: { marginTop: 20 },
  label: {
    color: Colors.textMuted,
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: 8,
    borderRadius: 12,
  },
  tile: { margin: 3 },
  add: {
    width: 32,
    height: 44,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    marginLeft: 6,
  },
  addText: { color: Colors.textMuted, fontSize: 22, fontWeight: '600' },
});
