import type { StorageKey } from './storage';

const PREFIX = 'riichi-calculator.';

export const load = (key: StorageKey): string | null => {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null; // Storage can be blocked, e.g. in private windows.
  }
};

export const save = (key: StorageKey, value: string) => {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch (error) {
    console.warn(`Could not save ${key}:`, error);
  }
};
