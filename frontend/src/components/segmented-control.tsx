import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export const SegmentedControl = <T extends string>({ options, value, onChange }: Props<T>) => (
  <View style={styles.control}>
    {options.map(option => {
      const selected = option.value === value;
      return (
        <TouchableOpacity
          key={option.value}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          activeOpacity={0.9}
          onPress={() => onChange(option.value)}
          style={[styles.segment, selected && styles.selected]}
        >
          <Text style={[styles.label, selected && styles.selectedLabel]}>{option.label}</Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  control: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 4,
  },
  segment: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  selected: { backgroundColor: Colors.accent },
  label: { color: Colors.textFaint, fontWeight: '700', fontSize: 13, textAlign: 'center' },
  selectedLabel: { color: Colors.white },
});
