import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { Icon } from './icon';

type Props = { message: string; tone?: 'bad' | 'good' };

/** An inline message, shown next to the action it concerns. */
export const Notice = ({ message, tone = 'bad' }: Props) => (
  <View style={[styles.notice, tone === 'good' && styles.good]} accessibilityRole="alert">
    <Icon
      name={tone === 'good' ? 'check' : 'warning'}
      color={tone === 'good' ? Colors.felt : Colors.red}
      size={20}
    />
    <Text style={[styles.text, tone === 'good' && styles.goodText]}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FBE9E5',
    borderRadius: 12,
    padding: 12,
  },
  good: { backgroundColor: '#E2EFE8' },
  text: { flex: 1, fontFamily: Fonts.body, fontSize: 15, lineHeight: 20, color: Colors.redDark },
  goodText: { color: Colors.felt },
});
