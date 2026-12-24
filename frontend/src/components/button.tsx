import { StyleSheet, Text, TouchableOpacity, type StyleProp, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const Button = ({ label, onPress, variant = 'primary', disabled, style }: Props) => (
  <TouchableOpacity
    accessibilityRole="button"
    activeOpacity={0.8}
    disabled={disabled}
    onPress={onPress}
    style={[styles.button, styles[variant], disabled && styles.disabled, style]}
  >
    <Text style={[styles.label, variant === 'secondary' && styles.secondaryLabel]}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: Colors.accent },
  secondary: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  danger: { backgroundColor: Colors.danger },
  disabled: { opacity: 0.6 },
  label: { color: Colors.white, fontSize: 16, fontWeight: '700', textAlign: 'center' },
  secondaryLabel: { color: Colors.textSoft, fontWeight: '600' },
});
