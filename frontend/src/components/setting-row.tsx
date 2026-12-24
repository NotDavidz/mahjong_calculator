import type { ReactNode } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { Icon } from './icon';

/** A label on the left and its control on the right. */
export const SettingRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    {children}
  </View>
);

type SwitchRowProps = { label: string; value: boolean; onChange: (value: boolean) => void };

export const SwitchRow = ({ label, value, onChange }: SwitchRowProps) => (
  <SettingRow label={label}>
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ true: Colors.felt, false: Colors.line }}
      thumbColor={Colors.card}
      // react-native-web colours the thumb separately while the switch is on.
      {...{ activeThumbColor: Colors.card }}
    />
  </SettingRow>
);

type CounterRowProps = {
  label: string;
  value: number;
  min?: number;
  step?: number;
  onChange: (value: number) => void;
};

export const CounterRow = ({ label, value, min = 0, step = 1, onChange }: CounterRowProps) => (
  <SettingRow label={label}>
    <View style={styles.counter}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${label} -`}
        disabled={value <= min}
        onPress={() => onChange(value - step)}
        style={[styles.counterButton, value <= min && styles.disabled]}
      >
        <Icon name="minus" color={Colors.ink} size={18} />
      </TouchableOpacity>
      <Text style={styles.counterValue}>{value.toLocaleString('en-US')}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${label} +`}
        onPress={() => onChange(value + step)}
        style={styles.counterButton}
      >
        <Icon name="plus" color={Colors.ink} size={18} />
      </TouchableOpacity>
    </View>
  </SettingRow>
);

const styles = StyleSheet.create({
  row: {
    minHeight: 44,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  label: { flex: 1, fontFamily: Fonts.body, fontSize: 16, color: Colors.ink },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.control,
    borderRadius: 13,
  },
  counterButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  counterValue: {
    minWidth: 24,
    fontFamily: Fonts.display,
    fontSize: 22,
    color: Colors.ink,
    textAlign: 'center',
  },
  disabled: { opacity: 0.3 },
});
