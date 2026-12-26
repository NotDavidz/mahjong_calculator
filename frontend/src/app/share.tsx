import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

import { Button } from '@/components/button';
import { GameLog } from '@/components/game/game-log';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { Colors } from '@/constants/theme';
import { useLocale } from '@/i18n/locale';
import { replay, type Game } from '@/lib/game';
import { decodeGame } from '@/lib/game-code';

export { ErrorScreen as ErrorBoundary } from '@/components/error-screen';

const readLink = (): Game | null => {
  // Shared links open in the browser, also on phones that have the app.
  if (Platform.OS !== 'web') return null;
  try {
    return decodeGame(window.location.hash.slice(1));
  } catch {
    return null;
  }
};

/** Shows the game stored in the link. Nothing is loaded from a server. */
export default function ShareScreen() {
  const lang = useLocale();
  const { t, locale } = lang;
  const router = useRouter();
  // Undefined until read: the page is pre-rendered, where the link is unknown.
  const [game, setGame] = useState<Game | null | undefined>(undefined);

  useEffect(() => {
    const read = () => setGame(readLink());
    read();
    if (Platform.OS !== 'web') return;
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  if (game === undefined) return <View style={{ flex: 1, backgroundColor: Colors.felt }} />;

  const openHome = () => router.replace('/');
  const date =
    game &&
    new Date(game.day * 24 * 60 * 60 * 1000).toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {
      timeZone: 'UTC',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <Screen
      {...lang}
      title={date ?? t.game.shared}
      backLabel={t.back}
      onBack={openHome}
      footer={<Button label={t.game.openApp} onPress={openHome} />}
    >
      {game ? <GameLog game={game} replay={replay(game)} /> : <Notice message={t.game.badLink} />}
    </Screen>
  );
}
