import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { TileIcon } from './tile-icon';

/** Tile height relative to its width. */
const RATIO = 4 / 3;

type Props = {
  name: string;
  width: number;
  selected?: boolean;
  disabled?: boolean;
  /** Extra words for screen readers, e.g. what tapping does. */
  hint?: string;
  onPress?: () => void;
};

/** A tile with visible thickness: white body on a coloured back. */
export const Tile = ({ name, width, selected, disabled, hint, onPress }: Props) => {
  const depth = Math.max(2, Math.round(width * 0.09));
  const radius = Math.round(width * 0.13);

  const body = (
    <View
      style={[
        styles.back,
        { width, borderRadius: radius, paddingBottom: depth },
        selected && styles.selected,
        disabled && styles.disabled,
      ]}
    >
      <View style={[styles.side, { borderRadius: radius, paddingBottom: depth }]}>
        <TileIcon name={name} width={width} height={width * RATIO} />
      </View>
    </View>
  );

  if (!onPress) return body;
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={hint}
      aria-selected={selected}
      aria-disabled={disabled}
      activeOpacity={0.7}
      disabled={disabled}
      onPress={onPress}
    >
      {body}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  back: { backgroundColor: Colors.tileBack, boxShadow: '0 3px 5px rgba(0, 0, 0, 0.28)' },
  side: { backgroundColor: Colors.tileEdge },
  selected: {
    transform: [{ translateY: -10 }],
    boxShadow: `0 0 0 3px ${Colors.selected}, 0 10px 12px rgba(0, 0, 0, 0.35)`,
  },
  disabled: { opacity: 0.3 },
});
