import type { Photo } from '@/types';

const MAX_WIDTH = 1080;

const loadImage = (uri: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('The photo could not be opened'));
    image.src = uri;
  });

/**
 * Browser version of prepare-image.ts. The photo is drawn once, at its final size:
 * expo-image-manipulator makes several full-size copies, and phone photos can be
 * larger than an iPhone allows a canvas to be.
 */
export const prepareImage = async ({ uri, turnLeft }: Photo): Promise<string> => {
  const image = await loadImage(uri);
  const { naturalWidth, naturalHeight } = image;
  const [width, height] = turnLeft ? [naturalHeight, naturalWidth] : [naturalWidth, naturalHeight];
  const scale = turnLeft ? MAX_WIDTH / width : Math.min(1, MAX_WIDTH / width);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The browser could not make a canvas');
  context.imageSmoothingQuality = 'high';
  if (turnLeft) {
    context.translate(0, canvas.height);
    context.rotate(-Math.PI / 2);
  }
  context.drawImage(image, 0, 0, naturalWidth * scale, naturalHeight * scale);

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  // Safari is slow to free the memory of a canvas unless it is emptied.
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('The photo could not be converted');
  return URL.createObjectURL(blob);
};
