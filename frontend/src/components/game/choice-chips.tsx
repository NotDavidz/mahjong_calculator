import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Props<T> = {
  label: string;
  hint?: string;
  options: { value: T; label: string; locked?: boolean }[];
  isSelected: (value: T) => boolean;
  onPress: (value: T) => void;
};

/** Large options that wrap onto several lines, for one or many choices. */
export const ChoiceChips = <T extends string | number | null>({
  label,
  hint,
  options,
  isSelected,
  onPress,
}: Props<T>) => (
  <View style={styles.group}>
    <View>
      <Text style={styles.label}>{label}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
    <View style={styles.chips}>
      {options.map(option => {
        const selected = isSelected(option.value);
        return (
          <TouchableOpacity
            key={String(option.value)}
            accessibilityRole="button"
            accessibilityLabel={`${label} ${option.label}`}
            accessibilityState={{ selected, disabled: option.locked }}
            disabled={option.locked}
            onPress={() => onPress(option.value)}
            style={[styles.chip, selected && styles.selected]}
          >
            <Text style={[styles.text, selected && styles.selectedText]} numberOfLines={1}>
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  group: { gap: 10 },
  label: { fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  hint: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 18, color: Colors.inkMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 48,
    minWidth: 52,
    maxWidth: '100%',
    flexGrow: 1,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.control,
  },
  selected: { backgroundColor: Colors.felt },
  text: { fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  selectedText: { color: Colors.onFelt },
});
