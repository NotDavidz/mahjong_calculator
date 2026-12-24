import { File, Paths } from 'expo-file-system';

/** Small strings kept on the device. The browser version is in storage.web.ts. */
export type StorageKey = 'game' | 'locale' | 'mode' | 'facePlayers' | 'seats';

const fileFor = (key: StorageKey) => new File(Paths.document, `${key}.txt`);

export const load = (key: StorageKey): string | null => {
  try {
    const file = fileFor(key);
    return file.exists ? file.textSync() : null;
  } catch (error) {
    console.warn(`Could not load ${key}:`, error);
    return null;
  }
};

export const save = (key: StorageKey, value: string) => {
  try {
    fileFor(key).write(value);
  } catch (error) {
    console.warn(`Could not save ${key}:`, error);
  }
};
