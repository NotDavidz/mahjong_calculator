import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { Photo } from '@/types';

const MAX_WIDTH = 1080;

/** Turn a photo upright if needed, then shrink and re-encode it so it uploads quickly. */
export const prepareImage = async ({ uri, width, turnLeft }: Photo): Promise<string> => {
  const context = ImageManipulator.manipulate(uri);
  if (turnLeft) context.rotate(-90);
  if (turnLeft || width > MAX_WIDTH) context.resize({ width: MAX_WIDTH });
  const image = await context.renderAsync();
  const result = await image.saveAsync({ compress: 0.9, format: SaveFormat.JPEG });
  return result.uri;
};
