import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { Icon } from './icon';

/** An inline problem report, shown next to the action it concerns. */
export const Notice = ({ message }: { message: string }) => (
  <View style={styles.notice} accessibilityRole="alert">
    <Icon name="warning" color={Colors.red} size={20} />
    <Text style={styles.text}>{message}</Text>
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
  text: { flex: 1, fontFamily: Fonts.body, fontSize: 15, lineHeight: 20, color: Colors.redDark },
});
