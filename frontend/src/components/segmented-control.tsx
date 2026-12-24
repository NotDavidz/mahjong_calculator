import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Option<T extends string> = {
  value: T;
  label: string;
  /** A large character above the label. */
  glyph?: string;
  /** A short explanation below the label. */
  hint?: string;
};

type Props<T extends string> = {
  /** Names the group for screen readers, and is shown above it if `showLabel` is set. */
  label: string;
  showLabel?: boolean;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const SegmentedControl = <T extends string>({
  label,
  showLabel,
  options,
  value,
  onChange,
}: Props<T>) => (
  <View style={styles.group}>
    {showLabel && <Text style={styles.groupLabel}>{label}</Text>}
    <View style={styles.control}>
      {options.map(option => {
        const selected = option.value === value;
        const color = selected ? styles.selectedText : null;
        return (
          <TouchableOpacity
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={showLabel ? `${label}: ${option.label}` : option.label}
            accessibilityState={{ selected }}
            activeOpacity={0.9}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && styles.selected]}
          >
            {option.glyph && <Text style={[styles.glyph, color]}>{option.glyph}</Text>}
            <Text style={[styles.label, color]}>{option.label}</Text>
            {option.hint && <Text style={[styles.hint, color]}>{option.hint}</Text>}
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  group: { gap: 8, width: '100%' },
  groupLabel: { fontFamily: Fonts.body, fontSize: 15, color: Colors.inkMuted },
  control: { flexDirection: 'row', backgroundColor: Colors.control, borderRadius: 13, padding: 4 },
  segment: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  selected: { backgroundColor: Colors.felt },
  glyph: { fontFamily: Fonts.strong, fontSize: 22, lineHeight: 28, color: Colors.ink },
  label: { fontFamily: Fonts.strong, fontSize: 15, color: Colors.ink, textAlign: 'center' },
  hint: { fontFamily: Fonts.body, fontSize: 13, color: Colors.inkMuted, textAlign: 'center' },
  selectedText: { color: Colors.onFelt },
});
