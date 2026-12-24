import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';

const DELAY_MS = 6000;

/** Mount while a request is running: explains the wait once it becomes noticeable. */
export const LoadingHint = ({ message }: { message: string }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return visible ? <Text style={styles.text}>{message}</Text> : null;
};

const styles = StyleSheet.create({
  text: { color: Colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: 16 },
});
