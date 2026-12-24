import { Share } from 'react-native';

const WEB_URL = (
  process.env.EXPO_PUBLIC_WEB_URL ?? 'https://riichi-mahjong-calculator.web.app'
).replace(/\/$/, '');

/**
 * A link that shows the game. The game itself is the part after "#", which
 * browsers never send to the server.
 */
export const shareUrl = (code: string) => `${WEB_URL}/share#${code}`;

/** Opens the share menu. The browser version is in share.web.ts. */
export const shareLink = async (code: string): Promise<'shared' | 'copied'> => {
  await Share.share({ message: shareUrl(code) });
  return 'shared';
};
