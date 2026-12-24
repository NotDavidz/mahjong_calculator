import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

const DELAY_MS = 6000;

type Props = { message: string; color?: string };

/** Mount while a request is running: explains the wait once it becomes noticeable. */
export const SlowHint = ({ message, color = Colors.inkMuted }: Props) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  return visible ? <Text style={[styles.text, { color }]}>{message}</Text> : null;
};

const styles = StyleSheet.create({
  text: { fontFamily: Fonts.body, fontSize: 14, textAlign: 'center' },
});
