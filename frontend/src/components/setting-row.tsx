import type { ReactNode } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { Colors } from '@/constants/theme';

const SettingRow = ({ label, children }: { label: string; children: ReactNode }) => (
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
      trackColor={{ true: Colors.accent, false: Colors.border }}
    />
  </SettingRow>
);

type CounterRowProps = { label: string; value: number; onChange: (value: number) => void };

export const CounterRow = ({ label, value, onChange }: CounterRowProps) => (
  <SettingRow label={label}>
    <View style={styles.counter}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${label} -`}
        onPress={() => onChange(Math.max(0, value - 1))}
      >
        <Text style={styles.counterButton}>-</Text>
      </TouchableOpacity>
      <Text style={styles.counterValue}>{value}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${label} +`}
        onPress={() => onChange(value + 1)}
      >
        <Text style={styles.counterButton}>+</Text>
      </TouchableOpacity>
    </View>
  </SettingRow>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  label: { color: Colors.text, fontSize: 16, fontWeight: '500', flexShrink: 1, marginRight: 12 },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingHorizontal: 5,
  },
  counterButton: {
    fontSize: 22,
    color: Colors.accent,
    fontWeight: 'bold',
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  counterValue: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
});
