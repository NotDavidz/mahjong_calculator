import { Asset, requestPermissionsAsync } from 'expo-media-library';

/** Keep a copy of the scan in the gallery. Scanning still works if this is refused. */
export const savePhoto = async (uri: string): Promise<void> => {
  try {
    const { granted } = await requestPermissionsAsync(true);
    if (granted) await Asset.create(uri);
  } catch (error) {
    console.warn('Could not save the photo:', error);
  }
};
