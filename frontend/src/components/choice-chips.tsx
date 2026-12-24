import type { ReactNode } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Option<T> = {
  value: T;
  label: string;
  /** A picture before the label. */
  accessory?: ReactNode;
  locked?: boolean;
};

type Props<T> = {
  /** Names the group for screen readers. Shown above it unless `hideLabel` is set. */
  label: string;
  hideLabel?: boolean;
  hint?: string;
  /** Two to a row, rather than as many as fit. */
  inPairs?: boolean;
  options: Option<T>[];
  isSelected: (value: T) => boolean;
  onPress: (value: T) => void;
};

/** Large options that wrap onto several lines, for one or many choices. */
export const ChoiceChips = <T extends string | number | null>({
  label,
  hideLabel,
  hint,
  inPairs,
  options,
  isSelected,
  onPress,
}: Props<T>) => (
  <View style={styles.group}>
    {!hideLabel && <Text style={styles.label}>{label}</Text>}
    {hint && <Text style={styles.hint}>{hint}</Text>}
    <View style={styles.chips}>
      {options.map(option => {
        const selected = isSelected(option.value);
        return (
          <TouchableOpacity
            key={String(option.value)}
            accessibilityRole="button"
            accessibilityLabel={hideLabel ? option.label : `${label} ${option.label}`}
            aria-selected={selected}
            aria-disabled={option.locked}
            disabled={option.locked}
            onPress={() => onPress(option.value)}
            style={[
              styles.chip,
              inPairs && styles.half,
              selected && styles.selected,
              option.locked && !selected && styles.locked,
            ]}
          >
            {option.accessory}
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
    flexDirection: 'row',
    minHeight: 48,
    minWidth: 52,
    maxWidth: '100%',
    flexGrow: 1,
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.control,
  },
  half: { flexBasis: '40%' },
  selected: { backgroundColor: Colors.felt },
  locked: { opacity: 0.4 },
  text: { flexShrink: 1, fontFamily: Fonts.strong, fontSize: 16, color: Colors.ink },
  selectedText: { color: Colors.onFelt },
});
