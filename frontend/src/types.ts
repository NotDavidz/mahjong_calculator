export type Wind = 'east' | 'south' | 'west' | 'north';
export type PlayerCount = 3 | 4;
/**
 * - four: ordinary four-player mahjong
 * - sanma: three players without the 2 to 8 of characters, no chi, norths set aside as kita
 * - three: three players with the full set of tiles and the four-player rules
 */
export type GameMode = 'four' | 'sanma' | 'three';
export type RiichiStatus = 'none' | 'riichi' | 'double';
export type Suit = 'man' | 'pin' | 'sou' | 'honors';

/** What the player picks. An ankan is sent to the API as a closed kan. */
export type MeldChoice = 'pon' | 'chi' | 'kan' | 'ankan';

/** A meld in the API's format, e.g. `{ suit: 'pin', tiles: '406' }`. */
export type Meld = {
  meld_type: 'pon' | 'chi' | 'kan' | 'shouminkan';
  suit: Suit;
  tiles: string;
  is_open: boolean;
  /** Set when the scanner had to guess at part of this meld. */
  needs_review?: boolean;
};

/** The tiles of a complete hand. Kita are norths set aside in sanma. */
export type HandTiles = { hand: string[]; melds: Meld[]; kita: number };

/** Everything about the win other than the tiles themselves. */
export type GameContext = {
  mode: GameMode;
  isTsumo: boolean;
  riichi: RiichiStatus;
  isIppatsu: boolean;
  isUnderTheSea: boolean;
  isKanWin: boolean;
  isFirstTurnWin: boolean;
  seatWind: Wind;
  roundWind: Wind;
  honba: number;
  doraIndicators: string[];
  uraDoraIndicators: string[];
};

export type Photo = {
  uri: string;
  width: number;
  /** Turn the photo a quarter to the left so that its right edge becomes the top. */
  turnLeft?: boolean;
};

export type ScanResult = {
  closed_hand_raw: string[];
  bottom_row_raw: string[];
  meld_options: Meld[][];
  /** Called tiles that fit no meld. Missing from older backends. */
  unread_tiles?: string[];
  /** Sanma only. Missing from older backends. */
  kita?: number;
};

export type ScoredYaku = { name: string; han: number | 'Yakuman' };

export type ScoreResult = {
  han: number;
  fu: number;
  /** Ron: the discarder's payment. Tsumo: the dealer's, or everyone's if the dealer won. */
  points: number;
  /** Tsumo by a non-dealer: each other non-dealer's payment. */
  additional_points: number;
  yaku: ScoredYaku[];
};
