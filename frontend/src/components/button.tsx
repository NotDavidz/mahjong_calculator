import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { Icon, type IconName } from './icon';

type Props = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** Follows the label, e.g. to show where the button leads. */
  iconAfter?: IconName;
  /** "quiet" and "outline" are for the felt background. */
  variant?: 'primary' | 'secondary' | 'quiet' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const Button = ({
  label,
  onPress,
  icon,
  iconAfter,
  variant = 'primary',
  disabled,
  loading,
  style,
}: Props) => {
  const primary = variant === 'primary';
  const color = variant === 'secondary' ? Colors.ink : Colors.onFelt;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      aria-disabled={disabled || loading}
      aria-busy={loading}
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        styles[variant],
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        icon && <Icon name={icon} color={color} size={primary ? 22 : 20} />
      )}
      <Text style={[styles.label, primary && styles.primaryLabel, { color }]}>{label}</Text>
      {iconAfter && <Icon name={iconAfter} color={color} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  // The darker lower edge gives the button the same thickness as the tiles.
  primary: { backgroundColor: Colors.red, borderBottomWidth: 4, borderBottomColor: Colors.redDark },
  secondary: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.line },
  quiet: { backgroundColor: Colors.feltDark },
  outline: { borderWidth: 1.5, borderColor: Colors.feltLine },
  disabled: { opacity: 0.4 },
  label: { fontFamily: Fonts.strong, fontSize: 15, flexShrink: 1, textAlign: 'center' },
  primaryLabel: { fontSize: 18 },
});
