import type { GameMode, MeldChoice, ScoredYaku, Suit } from '../types';
import { UMA, type Game, type Round, type Rules, type Win, type WinningHand } from './game.ts';
import { ALL_TILES, choiceOf, createMeld, playerCount } from './tiles.ts';

/**
 * Packs a whole game into a short string of URL-safe characters, for share links
 * and for saving the game on the device.
 *
 * Links must keep working, so the lists below may only be added to at the end.
 * Any other change to the format needs a new version.
 *
 * Version 2 adds the dora indicators of the round being played. It is only used
 * when there are any, so that older copies of the app can read all other links.
 */
const VERSIONS = [1, 2];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const MODES: GameMode[] = ['four', 'sanma', 'three'];
const ROUND_TYPES = ['win', 'draw', 'abort', 'penalty', 'adjust'] as const;
const MELD_TYPES: MeldChoice[] = ['pon', 'chi', 'kan', 'ankan'];
const SUITS: Suit[] = ['man', 'pin', 'sou', 'honors'];
export const YAKU_CODES = [
  'Riichi', 'Ippatsu', 'Menzen Tsumo', 'Pinfu', 'Tanyao', 'Iipeiko', 'Haitei Raoyue',
  'Houtei Raoyui', 'Rinshan Kaihou', 'Chankan', 'Yakuhai (haku)', 'Yakuhai (hatsu)',
  'Yakuhai (chun)', 'Yakuhai (seat wind east)', 'Yakuhai (seat wind south)',
  'Yakuhai (seat wind west)', 'Yakuhai (seat wind north)', 'Yakuhai (round wind east)',
  'Yakuhai (round wind south)', 'Yakuhai (round wind west)', 'Yakuhai (round wind north)',
  'Double Riichi', 'Open Riichi', 'Chiitoitsu', 'Ittsu', 'Sanshoku Doujun', 'Sanshoku Doukou',
  'Chantai', 'Toitoi', 'San Ankou', 'San Kantsu', 'Shou Sangen', 'Honroutou',
  'Double Open Riichi', 'Ryanpeikou', 'Junchan', 'Honitsu', 'Chinitsu', 'Renhou',
  'Nagashi Mangan', 'Kokushi Musou', 'Suu Ankou', 'Daisangen', 'Shousuushii', 'Tsuu Iisou',
  'Chinroutou', 'Ryuuiisou', 'Chuuren Poutou', 'Suu Kantsu', 'Tenhou', 'Chiihou',
  'Renhou (yakuman)', 'Daisharin', 'Daichisei', 'Sashikomi', 'Paarenchan',
  'Kokushi Musou Juusanmen Matchi', 'Suu Ankou Tanki', 'Dai Suushii', 'Daburu Chuuren Poutou',
  'Dora', 'Aka Dora', 'Ura Dora', 'Kita',
];

/** The link was cut short, mistyped, or made by a newer version of the app. */
export class BadCodeError extends Error {}

class Writer {
  private bits: number[] = [];

  uint(value: number, size: number) {
    for (let i = size - 1; i >= 0; i--) this.bits.push(Math.floor(value / 2 ** i) % 2);
  }
  flag(value: boolean) {
    this.uint(value ? 1 : 0, 1);
  }
  /** A number of any size: groups of four bits, each led by a "more to come" bit. */
  number(value: number) {
    this.flag(value >= 16);
    this.uint(value % 16, 4);
    if (value >= 16) this.number(Math.floor(value / 16));
  }
  /** A multiple of 100 that may be negative. */
  points(value: number) {
    this.flag(value < 0);
    this.number(Math.round(Math.abs(value) / 100));
  }
  list<T>(items: T[], write: (item: T) => void) {
    this.number(items.length);
    items.forEach(write);
  }
  toString() {
    while (this.bits.length % 6) this.bits.push(0);
    let text = '';
    for (let i = 0; i < this.bits.length; i += 6) {
      text += ALPHABET[parseInt(this.bits.slice(i, i + 6).join(''), 2)];
    }
    return text;
  }
}

class Reader {
  private bits: number[];
  private position = 0;

  constructor(text: string) {
    this.bits = [...text].flatMap(char => {
      const value = ALPHABET.indexOf(char);
      return [32, 16, 8, 4, 2, 1].map(bit => (value & bit ? 1 : 0));
    });
  }
  uint(size: number): number {
    if (this.position + size > this.bits.length) throw new BadCodeError();
    let value = 0;
    for (let i = 0; i < size; i++) value = value * 2 + this.bits[this.position++];
    return value;
  }
  flag = () => this.uint(1) === 1;
  number(): number {
    const more = this.flag();
    const value = this.uint(4);
    return more ? value + 16 * this.number() : value;
  }
  points(): number {
    const sign = this.flag() ? -1 : 1;
    // Avoids a negative zero.
    return this.number() * 100 * sign || 0;
  }
  list<T>(read: () => T): T[] {
    const length = this.number();
    if (length > this.bits.length) throw new BadCodeError();
    return Array.from({ length }, read);
  }
  /** An index into `items`. */
  pick<T>(items: readonly T[], index: number): T {
    if (index >= items.length) throw new BadCodeError();
    return items[index];
  }
}

/** Two characters that change if any other character does. */
const checksum = (text: string): string => {
  let sum = 7;
  for (const char of text) sum = (sum * 31 + char.charCodeAt(0)) % 4093;
  return ALPHABET[sum >> 6] + ALPHABET[sum & 63];
};

const writePlayers = (w: Writer, players: number[], count: number) => {
  for (let i = 0; i < count; i++) w.flag(players.includes(i));
};
const readPlayers = (r: Reader, count: number) =>
  Array.from({ length: count }, (_, i) => i).filter(() => r.flag());

const readPlayer = (r: Reader, count: number) => {
  const player = r.uint(2);
  if (player >= count) throw new BadCodeError();
  return player;
};

const writeTile = (w: Writer) => (tile: string) => w.uint(ALL_TILES.indexOf(tile), 6);
const readTile = (r: Reader) => () => r.pick(ALL_TILES, r.uint(6));

const writeHand = (w: Writer, hand: WinningHand) => {
  w.list(hand.hand, writeTile(w));
  w.uint(hand.winIndex, 4);
  w.list(hand.melds, meld => {
    w.uint(MELD_TYPES.indexOf(choiceOf(meld)), 2);
    w.uint(SUITS.indexOf(meld.suit), 2);
    for (const digit of meld.tiles) w.uint(Number(digit), 4);
  });
  w.uint(hand.kita, 3);
  w.list(hand.doraIndicators, writeTile(w));
  w.list(hand.uraDoraIndicators, writeTile(w));
  w.list(
    hand.yaku.filter(yaku => YAKU_CODES.includes(yaku.name)),
    ({ name, han }) => {
      w.uint(YAKU_CODES.indexOf(name), 7);
      w.number(han === 'Yakuman' ? 0 : han);
    }
  );
};

const readHand = (r: Reader): WinningHand => {
  const hand = r.list(readTile(r));
  const winIndex = r.uint(4);
  if (winIndex >= hand.length) throw new BadCodeError();
  const melds = r.list(() => {
    const type = MELD_TYPES[r.uint(2)];
    const suit = SUITS[r.uint(2)];
    const size = type === 'pon' || type === 'chi' ? 3 : 4;
    const digits = Array.from({ length: size }, () => r.uint(4));
    if (digits.some(d => (suit === 'honors' ? d < 1 || d > 7 : d > 9))) throw new BadCodeError();
    return createMeld(type, suit, digits.join(''));
  });
  return {
    hand,
    winIndex,
    melds,
    kita: r.uint(3),
    doraIndicators: r.list(readTile(r)),
    uraDoraIndicators: r.list(readTile(r)),
    yaku: r.list((): ScoredYaku => {
      const name = r.pick(YAKU_CODES, r.uint(7));
      return { name, han: r.number() || 'Yakuman' };
    }),
  };
};

const writeRound = (w: Writer, players: number) => (round: Round) => {
  w.uint(ROUND_TYPES.indexOf(round.type), 3);
  if ('riichi' in round) writePlayers(w, round.riichi, players);
  switch (round.type) {
    case 'win':
      w.uint(round.from === null ? 0 : round.from + 1, 3);
      w.list(round.wins, win => {
        w.uint(win.player, 2);
        w.number(win.han);
        w.number(win.fu);
        w.uint(win.yakuman, 3);
        w.flag(!!win.hand);
        if (win.hand) writeHand(w, win.hand);
      });
      break;
    case 'draw':
      writePlayers(w, round.tenpai, players);
      writePlayers(w, round.nagashi, players);
      break;
    case 'penalty':
      w.uint(round.player, 2);
      break;
    case 'adjust':
      round.deltas.forEach(delta => w.points(delta));
  }
};

const readRound = (r: Reader, players: number) => (): Round => {
  const type = r.pick(ROUND_TYPES, r.uint(3));
  if (type === 'penalty') return { type, player: readPlayer(r, players) };
  if (type === 'adjust') {
    return { type, deltas: Array.from({ length: players }, () => r.points()) };
  }

  const riichi = readPlayers(r, players);
  if (type === 'abort') return { type, riichi };
  if (type === 'draw') {
    return { type, riichi, tenpai: readPlayers(r, players), nagashi: readPlayers(r, players) };
  }
  const from = r.uint(3);
  if (from > players) throw new BadCodeError();
  const wins = r.list((): Win => {
    const win: Win = {
      player: readPlayer(r, players),
      han: r.number(),
      fu: r.number(),
      yakuman: r.uint(3),
    };
    return r.flag() ? { ...win, hand: readHand(r) } : win;
  });
  if (wins.length === 0 || wins.some(win => win.player === from - 1)) throw new BadCodeError();
  return { type, riichi, from: from === 0 ? null : from - 1, wins };
};

export const encodeGame = ({ rules, names, day, rounds, riichi, dora, ended }: Game): string => {
  const w = new Writer();
  w.uint(dora.length > 0 ? 2 : 1, 4);
  w.uint(MODES.indexOf(rules.mode), 2);
  w.flag(rules.winds === 1);
  w.flag(rules.bust);
  w.flag(rules.extraWind);
  w.uint(rules.uma, 3);
  w.points(rules.startPoints);
  w.points(rules.targetPoints);
  for (const name of names) w.list([...name], char => w.number(char.codePointAt(0)!));
  w.number(day);
  w.flag(ended);
  writePlayers(w, riichi, names.length);
  if (dora.length > 0) w.list(dora, writeTile(w));
  w.list(rounds, writeRound(w, names.length));
  const text = w.toString();
  return text + checksum(text);
};

/** Throws a BadCodeError if the code is damaged. */
export const decodeGame = (code: string): Game => {
  const text = code.slice(0, -2);
  if (!text || checksum(text) !== code.slice(-2)) throw new BadCodeError();

  const r = new Reader(text);
  const version = r.uint(4);
  if (!VERSIONS.includes(version)) throw new BadCodeError();
  const mode = r.pick(MODES, r.uint(2));
  const players = playerCount(mode);
  const rules: Rules = {
    mode,
    winds: r.flag() ? 1 : 2,
    bust: r.flag(),
    extraWind: r.flag(),
    uma: r.uint(3),
    startPoints: r.points(),
    targetPoints: r.points(),
  };
  r.pick(UMA[players], rules.uma);
  return {
    rules,
    names: Array.from({ length: players }, () =>
      r
        .list(() => {
          const char = r.number();
          if (char > 0x10ffff) throw new BadCodeError();
          return String.fromCodePoint(char);
        })
        .join('')
    ),
    day: r.number(),
    ended: r.flag(),
    riichi: readPlayers(r, players),
    dora: version >= 2 ? r.list(readTile(r)) : [],
    rounds: r.list(readRound(r, players)),
  };
};
