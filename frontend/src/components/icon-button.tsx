import { StyleSheet, Text, TouchableOpacity } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { Icon, type IconName } from './icon';

type Props = { icon: IconName; label: string; disabled?: boolean; onPress: () => void };

/** A square button with its icon above a short label. Several share a row. */
export const IconButton = ({ icon, label, disabled, onPress }: Props) => (
  <TouchableOpacity
    accessibilityRole="button"
    aria-disabled={disabled}
    disabled={disabled}
    onPress={onPress}
    style={[styles.button, disabled && styles.disabled]}
  >
    <Icon name={icon} color={Colors.felt} size={24} />
    <Text style={styles.label} numberOfLines={1}>
      {label}
    </Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 76,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  disabled: { opacity: 0.4 },
  label: { fontFamily: Fonts.strong, fontSize: 15, color: Colors.ink },
});
