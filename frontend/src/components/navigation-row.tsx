import { StyleSheet, View } from 'react-native';

import { Button } from './button';

type Props = {
  backLabel: string;
  nextLabel: string;
  onBack: () => void;
  onNext: () => void;
  disabled?: boolean;
};

export const NavigationRow = ({ backLabel, nextLabel, onBack, onNext, disabled }: Props) => (
  <View style={styles.row}>
    <Button
      label={backLabel}
      variant="secondary"
      onPress={onBack}
      disabled={disabled}
      style={styles.back}
    />
    <Button label={nextLabel} onPress={onNext} disabled={disabled} style={styles.next} />
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, marginTop: 35 },
  back: { flex: 1 },
  next: { flex: 2 },
});
