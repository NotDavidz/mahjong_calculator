import type { PlayerCount } from '../types';

/**
 * Who sits at each side of the phone: bottom, right, top, left. That is the turn
 * order around the table, so any arrangement made here keeps it. With three
 * players, one side is null.
 */
export type Seats = (number | null)[];

const SIDES = 4;

export const defaultSeats = (players: PlayerCount): Seats =>
  Array.from({ length: SIDES }, (_, side) => (side < players ? side : null));

/** Leave `side` empty. Whoever sits between it and the old gap moves up by one. */
export const moveGap = (seats: Seats, side: number): Seats => {
  const next = [...seats];
  const gap = seats.indexOf(null);
  // The short way round, so that as few players as possible move.
  const step = (gap - side + SIDES) % SIDES === 3 ? -1 : 1;
  for (let to = gap; to !== side; to = (to - step + SIDES) % SIDES) {
    next[to] = seats[(to - step + SIDES) % SIDES];
  }
  next[side] = null;
  return next;
};

/** Move every player to the next side that is in use, leaving the gap where it is. */
export const turnSeats = (seats: Seats): Seats => {
  const players = seats.filter(player => player !== null);
  const turned = [players[players.length - 1], ...players.slice(0, -1)];
  return seats.map(player => (player === null ? null : turned.shift()!));
};

/** E.g. "012-" */
export const encodeSeats = (seats: Seats) => seats.map(player => player ?? '-').join('');

/** Falls back to the usual seats if the code is missing or for another number of players. */
export const decodeSeats = (code: string | null, players: PlayerCount): Seats => {
  const fallback = defaultSeats(players);
  if (!code) return fallback;
  const seats = [...code].map(char => (char === '-' ? null : Number(char)));
  // Valid seats are a rotation of the usual ones, with the gap anywhere.
  const order = seats.filter(player => player !== null);
  const start = order.indexOf(0);
  const isValid =
    seats.length === SIDES &&
    order.length === players &&
    order.every((_, i) => order[(start + i) % players] === i);
  return isValid ? seats : fallback;
};
