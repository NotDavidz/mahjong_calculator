import type { GameMode, Meld, MeldChoice, PlayerCount, Suit } from '../types';

/**
 * Tiles use the detector's names: "1m"-"9m" (also p and s), "0m" for a red
 * five, romaji for honors, and "back" for a face-down tile.
 */
const HONORS = ['ton', 'nan', 'shaa', 'pei', 'haku', 'hatsu', 'chun'];
const SUITS: Record<string, Suit> = { m: 'man', p: 'pin', s: 'sou' };
const SUIT_LETTERS: Record<string, string> = { man: 'm', pin: 'p', sou: 's' };

export const ALL_TILES = [
  ...['m', 'p', 's'].flatMap(suit => [...'1234506789'].map(digit => digit + suit)),
  ...HONORS,
];

/** Tiles as laid out on the tile keyboard: 1-5, then 6-9 and the red five. */
export const TILES_BY_SUIT: Record<Suit, string[]> = {
  man: [...'1234567890'].map(digit => `${digit}m`),
  pin: [...'1234567890'].map(digit => `${digit}p`),
  sou: [...'1234567890'].map(digit => `${digit}s`),
  honors: HONORS,
};

/** False for a face-down tile, which the scanner can report but a player cannot hold. */
export const isTile = (name: string): boolean => ALL_TILES.includes(name);

export const sortTiles = (tiles: string[]): string[] =>
  [...tiles].sort((a, b) => ALL_TILES.indexOf(a) - ALL_TILES.indexOf(b));

/** Concealed tiles still needed; negative if there are too many. Any meld stands for three. */
export const tilesMissing = (hand: string[], melds: Meld[]): number =>
  14 - 3 * melds.length - hand.length;

/** Whether all four copies of a tile are in use, counting a red five as a five. */
export const isUsedUp = (tile: string, used: string[]): boolean => {
  const face = (name: string) => name.replace('0', '5');
  return used.filter(name => face(name) === face(tile)).length >= 4;
};

const digitValue = (digit: string) => (digit === '0' ? 5 : Number(digit));

/** "0p" -> { suit: 'pin', digit: '0' }, "chun" -> { suit: 'honors', digit: '7' } */
export const parseTile = (tile: string): { suit: Suit; digit: string } => {
  const honor = HONORS.indexOf(tile);
  return honor >= 0
    ? { suit: 'honors', digit: String(honor + 1) }
    : { suit: SUITS[tile[1]], digit: tile[0] };
};

export const tileName = (suit: Suit, digit: string) =>
  suit === 'honors' ? HONORS[Number(digit) - 1] : digit + SUIT_LETTERS[suit];

export const meldTiles = (meld: Meld): string[] =>
  [...meld.tiles].map(digit => tileName(meld.suit, digit));

/** The kind of meld the player would pick to get this one. */
export const choiceOf = (meld: Meld): MeldChoice =>
  meld.meld_type === 'pon' || meld.meld_type === 'chi'
    ? meld.meld_type
    : meld.is_open
      ? 'kan'
      : 'ankan';

export const playerCount = (mode: GameMode): PlayerCount => (mode === 'four' ? 4 : 3);

/** Sanma leaves out the 2 to 8 of characters. */
export const isInGame = (tile: string, mode: GameMode): boolean =>
  mode !== 'sanma' || !/^[02-8]m$/.test(tile);

/** Tiles as they sit on the table: a closed kan has its outer tiles face down. */
export const meldDisplayTiles = (meld: Meld): string[] => {
  const tiles = meldTiles(meld);
  // The first two digits, so that a red five ("0555") stays visible.
  return !meld.is_open && tiles.length === 4 ? ['back', tiles[0], tiles[1], 'back'] : tiles;
};

/** Digit strings per suit, e.g. { man: '123', pin: '', sou: '406', honors: '777' }. */
export const groupBySuit = (tiles: string[]): Record<Suit, string> => {
  const groups: Record<Suit, string[]> = { man: [], pin: [], sou: [], honors: [] };
  for (const tile of tiles) {
    const { suit, digit } = parseTile(tile);
    groups[suit].push(digit);
  }
  const join = (digits: string[]) =>
    digits.sort((a, b) => digitValue(a) - digitValue(b)).join('');
  return {
    man: join(groups.man),
    pin: join(groups.pin),
    sou: join(groups.sou),
    honors: join(groups.honors),
  };
};

/** API format for a dora indicator: "chun" -> "7z". A red five indicates like any five. */
export const toDoraIndicator = (tile: string): string => {
  const { suit, digit } = parseTile(tile);
  return suit === 'honors' ? `${digit}z` : `${digitValue(digit)}${SUIT_LETTERS[suit]}`;
};

export const createMeld = (type: MeldChoice, suit: Suit, tiles: string): Meld => ({
  meld_type: type === 'ankan' ? 'kan' : type,
  suit,
  tiles,
  is_open: type !== 'ankan',
});

export type MeldFromTile =
  | { meld: Meld }
  | { error: 'honorChi' | 'chiStart' }
  /** A red five can sit anywhere in a chi, so the player has to choose. */
  | { redFiveOptions: Meld[] };

/** Build a meld from its type and first tile. */
export const meldFromTile = (type: MeldChoice, tile: string): MeldFromTile => {
  const { suit, digit } = parseTile(tile);
  const value = digitValue(digit);

  if (type !== 'chi') {
    const copies = type === 'pon' ? 2 : 3;
    return { meld: createMeld(type, suit, digit + String(value).repeat(copies)) };
  }
  if (suit === 'honors') return { error: 'honorChi' };
  if (digit === '0') {
    return { redFiveOptions: ['340', '406', '067'].map(run => createMeld('chi', suit, run)) };
  }
  if (value > 7) return { error: 'chiStart' };
  return { meld: createMeld('chi', suit, `${value}${value + 1}${value + 2}`) };
};
