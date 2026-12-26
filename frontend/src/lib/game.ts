import type { GameMode, Meld, PlayerCount, ScoredYaku, Wind } from '../types';
import { playerCount } from './tiles.ts';

/**
 * The full-game tracker. A game is only its rules and a list of rounds; scores,
 * dealer, honba and riichi sticks are always worked out by replaying that list.
 * Undoing a round or opening a shared link therefore needs no extra logic.
 *
 * Players are numbered by seat in turn order. Player 0 is the first dealer.
 */
export type Rules = {
  mode: GameMode;
  /** How many winds are played: 1 is an east-only game, 2 is east and south. */
  winds: 1 | 2;
  startPoints: number;
  /** Points a player must reach. Final results are counted from here. */
  targetPoints: number;
  /** Index into UMA. */
  uma: number;
  /** Ends when someone drops below zero. */
  bust: boolean;
  /** Plays on for up to one more wind while nobody has reached the target. */
  extraWind: boolean;
};

/** Placement bonuses in thousands, first place first. */
export const UMA: Record<PlayerCount, number[][]> = {
  4: [[0, 0, 0, 0], [10, 5, -5, -10], [20, 10, -10, -20], [30, 10, -10, -30]],
  3: [[0, 0, 0], [10, 0, -10], [15, 0, -15], [20, 0, -20]],
};

export const defaultRules = (mode: GameMode): Rules => ({
  mode,
  winds: 2,
  startPoints: mode === 'sanma' ? 35000 : 25000,
  targetPoints: mode === 'sanma' ? 40000 : 30000,
  uma: 2,
  bust: true,
  extraWind: false,
});

/** The winner's tiles. Missing if only han and fu were entered. */
export type WinningHand = {
  hand: string[];
  winIndex: number;
  melds: Meld[];
  kita: number;
  doraIndicators: string[];
  uraDoraIndicators: string[];
  yaku: ScoredYaku[];
};

export type HandValue = {
  han: number;
  fu: number;
  /** How many yakuman the hand is worth; 0 for ordinary hands. */
  yakuman: number;
};

export type Win = HandValue & { player: number; hand?: WinningHand };

export type Round =
  /** `from` is the discarder, or null for a tsumo. */
  | { type: 'win'; riichi: number[]; from: number | null; wins: Win[] }
  | { type: 'draw'; riichi: number[]; tenpai: number[]; nagashi: number[] }
  | { type: 'abort'; riichi: number[] }
  | { type: 'penalty'; player: number }
  | { type: 'adjust'; deltas: number[] };

export type Game = {
  rules: Rules;
  /** Empty names are shown as "Player 1" and so on. */
  names: string[];
  /** Days since 1 January 1970. */
  day: number;
  rounds: Round[];
  /** Who has declared riichi in the round being played. */
  riichi: number[];
  /** The dora indicators of the round being played. */
  dora: string[];
  /** Ended by hand rather than by the rules. */
  ended: boolean;
};

export type Table = {
  scores: number[];
  /** 0 is the east round. */
  wind: number;
  dealer: number;
  honba: number;
  /** Riichi sticks left over from earlier rounds. */
  sticks: number;
};

export type RoundResult = { round: Round; before: Table; after: Table; deltas: number[] };

export const RIICHI_STICK = 1000;
const HONBA = 100;
export const WINDS: Wind[] = ['east', 'south', 'west', 'north'];

export const windAt = (index: number): Wind => WINDS[index % 4];

export const seatWind = (player: number, { dealer, scores }: Table): Wind =>
  WINDS[(player - dealer + scores.length) % scores.length];

const roundUp = (points: number) => Math.ceil(points / 100) * 100;

export const basePoints = ({ han, fu, yakuman }: HandValue): number => {
  if (yakuman > 0) return 8000 * Math.min(yakuman, 6);
  if (han >= 13) return 8000;
  if (han >= 11) return 6000;
  if (han >= 8) return 4000;
  if (han >= 6) return 3000;
  if (han >= 5) return 2000;
  return Math.min(2000, fu * 2 ** (2 + han));
};

/** What each player gains or loses from one winning hand, riichi sticks aside. */
export const winDeltas = (
  value: HandValue,
  player: number,
  from: number | null,
  { scores, dealer }: Table,
  honba: number
): number[] => {
  const base = basePoints(value);
  const deltas = scores.map(() => 0);
  const pay = (payer: number, points: number) => {
    deltas[payer] -= points;
    deltas[player] += points;
  };

  if (from !== null) {
    pay(from, roundUp(base * (player === dealer ? 6 : 4)) + honba * HONBA * (scores.length - 1));
    return deltas;
  }
  // With three players the missing north simply pays nothing ("tsumo loss").
  for (const payer of scores.keys()) {
    if (payer === player) continue;
    pay(payer, roundUp(base * (player === dealer || payer === dealer ? 2 : 1)) + honba * HONBA);
  }
  return deltas;
};

/** The winners in the order they are paid: the first after the discarder comes first. */
const inTurnOrder = (wins: Win[], from: number | null, players: number) =>
  from === null
    ? wins
    : [...wins].sort(
        (a, b) => ((a.player - from + players) % players) - ((b.player - from + players) % players)
      );

const MANGAN: HandValue = { han: 5, fu: 30, yakuman: 0 };

export const playRound = (before: Table, round: Round): RoundResult => {
  const players = before.scores.length;
  const deltas = before.scores.map(() => 0);
  const add = (changes: number[]) => changes.forEach((change, i) => (deltas[i] += change));
  const finish = (next: Partial<Table>): RoundResult => ({
    round,
    before,
    deltas,
    after: { ...before, ...next, scores: before.scores.map((score, i) => score + deltas[i]) },
  });

  if (round.type === 'adjust') {
    add(round.deltas);
    return finish({});
  }
  if (round.type === 'penalty') {
    // A reversed mangan. The round is played again and its riichi sticks go back.
    add(winDeltas(MANGAN, round.player, null, before, 0).map(change => -change || 0));
    return finish({});
  }

  for (const player of round.riichi) deltas[player] -= RIICHI_STICK;
  const sticks = before.sticks + round.riichi.length;

  const nextRound = (dealerStays: boolean, honba: number, left: number) => {
    if (dealerStays) return finish({ honba, sticks: left });
    const dealer = (before.dealer + 1) % players;
    return finish({ dealer, wind: before.wind + (dealer === 0 ? 1 : 0), honba, sticks: left });
  };

  switch (round.type) {
    case 'win': {
      // With several winners, only the first is paid the honba and the riichi sticks.
      inTurnOrder(round.wins, round.from, players).forEach((win, index) => {
        add(winDeltas(win, win.player, round.from, before, index === 0 ? before.honba : 0));
        if (index === 0) deltas[win.player] += sticks * RIICHI_STICK;
      });
      const dealerWon = round.wins.some(win => win.player === before.dealer);
      return nextRound(dealerWon, dealerWon ? before.honba + 1 : 0, 0);
    }
    case 'draw': {
      const ready = round.tenpai.length;
      if (round.nagashi.length > 0) {
        for (const player of round.nagashi) add(winDeltas(MANGAN, player, null, before, 0));
      } else if (ready > 0 && ready < players) {
        const pool = 1000 * (players - 1);
        add(
          deltas.map((_, i) =>
            round.tenpai.includes(i) ? pool / ready : -pool / (players - ready)
          )
        );
      }
      return nextRound(round.tenpai.includes(before.dealer), before.honba + 1, sticks);
    }
    case 'abort':
      return nextRound(true, before.honba + 1, sticks);
  }
};

const isFinished = ({ round, after }: RoundResult, rules: Rules): boolean => {
  if (round.type === 'adjust' || round.type === 'penalty') return false;
  if (rules.bust && after.scores.some(score => score < 0)) return true;
  if (after.wind < rules.winds) return false;
  if (!rules.extraWind || after.wind > rules.winds) return true;
  return after.scores.some(score => score >= rules.targetPoints);
};

export type Replay = { results: RoundResult[]; table: Table; isOver: boolean };

export const replay = ({ rules, rounds, ended }: Game): Replay => {
  let table: Table = {
    scores: Array.from({ length: playerCount(rules.mode) }, () => rules.startPoints),
    wind: 0,
    dealer: 0,
    honba: 0,
    sticks: 0,
  };
  const results = rounds.map(round => {
    const result = playRound(table, round);
    table = result.after;
    return result;
  });
  const last = results.at(-1);
  return { results, table, isOver: ended || (!!last && isFinished(last, rules)) };
};

/** In the final round, a dealer who is still dealer and in first place may choose to stop. */
export const dealerMayStop = ({ results, table }: Replay, rules: Rules): boolean => {
  const last = results.at(-1);
  const { scores, dealer, wind } = table;
  return (
    !!last &&
    (last.round.type === 'win' || last.round.type === 'draw') &&
    last.before.dealer === dealer &&
    wind === rules.winds - 1 &&
    dealer === scores.length - 1 &&
    scores[dealer] >= rules.targetPoints &&
    scores.every((score, i) => i === dealer || score < scores[dealer])
  );
};

export type Standing = { player: number; score: number; final: number };

/** Players from first to last. Ties go to whoever was dealer earlier. */
export const getStandings = ({ scores, sticks }: Table, rules: Rules): Standing[] => {
  const order = [...scores.keys()].sort((a, b) => scores[b] - scores[a] || a - b);
  const bonus = ((rules.targetPoints - rules.startPoints) * scores.length) / 1000;
  return order.map((player, rank) => {
    const isFirst = rank === 0;
    // Riichi sticks nobody won go to first place.
    const score = scores[player] + (isFirst ? sticks * RIICHI_STICK : 0);
    const final =
      (score - rules.targetPoints) / 1000 + UMA[playerCount(rules.mode)][rules.uma][rank] + (isFirst ? bonus : 0);
    return { player, score, final: Math.round(final * 10) / 10 };
  });
};

/** Fu values that can occur with this many han. Above four han, fu no longer matter. */
export const possibleFu = (han: number, isTsumo: boolean): number[] => {
  if (han > 4) return [];
  const fu = [30, 40, 50, 60, 70, 80, 90, 100, 110];
  // Seven pairs is worth two han, plus one more when self-drawn.
  if (han >= (isTsumo ? 3 : 2)) fu.unshift(25);
  // Only a self-drawn pinfu, at least two han, counts 20 fu.
  if (isTsumo && han >= 2) fu.unshift(20);
  return fu;
};
