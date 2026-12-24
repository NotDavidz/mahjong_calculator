import type { Locale } from '../i18n/translations';
import type { Meld, MeldChoice, Suit } from '../types';
import { createMeld, tileName } from './tiles.ts';

/**
 * An entry of src/data/yaku-guide.json. backend/tests/test_yaku_guide.py scores
 * every example, so what the page says is what the calculator does.
 */
export type YakuGuideEntry = {
  /** The library's name, as in YAKU_NAMES. */
  yaku: string;
  title?: Record<Locale, string>;
  closed: number | 'Yakuman';
  /** Null if the yaku needs a closed hand. */
  open: number | 'Yakuman' | null;
  /** Worth two yakuman. */
  double?: boolean;
  text: Record<Locale, string>;
  /** Missing for yaku that depend on timing rather than on tiles. */
  example?: { hand: string; win: string; melds?: string[]; tsumo?: boolean };
};

const SUITS: Record<string, Suit> = { m: 'man', p: 'pin', s: 'sou', z: 'honors' };

const parseGroups = (text: string) =>
  [...text.matchAll(/(\d+)([mpsz])/g)].map(([, digits, letter]) => ({
    suit: SUITS[letter],
    digits,
  }));

/** "234m55z" -> ["2m", "3m", "4m", "haku", "haku"] */
export const parseTiles = (text: string): string[] =>
  parseGroups(text).flatMap(({ suit, digits }) => [...digits].map(d => tileName(suit, d)));

/** "ankan 1111m" -> a closed kan */
export const parseMeld = (text: string): Meld => {
  const [type, tiles] = text.split(' ');
  const [{ suit, digits }] = parseGroups(tiles);
  return createMeld(type as MeldChoice, suit, digits);
};
