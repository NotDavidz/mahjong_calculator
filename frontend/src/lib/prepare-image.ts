import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_WIDTH = 1080;

/** Shrink and re-encode a photo as JPEG so it uploads quickly. */
export const prepareImage = async (uri: string, width: number): Promise<string> => {
  const context = ImageManipulator.manipulate(uri);
  if (width > MAX_WIDTH) context.resize({ width: MAX_WIDTH });
  const image = await context.renderAsync();
  const result = await image.saveAsync({ compress: 0.9, format: SaveFormat.JPEG });
  return result.uri;
};
