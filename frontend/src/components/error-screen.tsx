import { useRouter, type ErrorBoundaryProps } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { Button } from './button';
import { Icon } from './icon';

/**
 * Shown in place of a page that crashed, which would otherwise be left blank. An
 * installed web app has no reload button, so this has to offer a way out.
 * Pages use it by exporting it as `ErrorBoundary`.
 */
export const ErrorScreen = ({ retry }: ErrorBoundaryProps) => {
  const { t } = useLocale();
  const router = useRouter();

  const startOver = () => {
    router.replace('/');
    retry();
  };

  return (
    <View style={styles.screen}>
      <Icon name="warning" color={Colors.selected} size={56} />
      <Text style={styles.text}>{t.errors.crashed}</Text>
      <Button label={t.startOver} onPress={startOver} />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    padding: 24,
    backgroundColor: Colors.felt,
  },
  text: { fontFamily: Fonts.display, fontSize: 26, color: Colors.onFelt, textAlign: 'center' },
});
