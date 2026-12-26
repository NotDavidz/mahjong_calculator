import assert from 'node:assert/strict';
import test from 'node:test';

import { YAKU_NAMES } from '../src/i18n/yaku.ts';
import { BadCodeError, decodeGame, encodeGame, YAKU_CODES } from '../src/lib/game-code.ts';
import {
  basePoints,
  dealerMayStop,
  defaultRules,
  getStandings,
  playRound,
  possibleFu,
  replay,
  seatWind,
} from '../src/lib/game.ts';

const table = (players, changes = {}) => ({
  scores: Array(players).fill(25000), wind: 0, dealer: 0, honba: 0, sticks: 0, ...changes,
});
const value = (han, fu, yakuman = 0) => ({ han, fu, yakuman });
const win = (from, wins, riichi = []) => ({
  type: 'win', from, riichi, wins: wins.map(([player, ...v]) => ({ player, ...value(...v) })),
});
const draw = (tenpai, riichi = [], nagashi = []) => ({ type: 'draw', tenpai, riichi, nagashi });
const game = (mode, rounds, rules = {}) => ({
  rules: { ...defaultRules(mode), ...rules },
  names: Array(mode === 'four' ? 4 : 3).fill(''),
  day: 20000, rounds, riichi: [], dora: [], ended: false,
});
const deltas = (before, round) => playRound(before, round).deltas;
const next = (before, round) => {
  const { wind, dealer, honba, sticks } = playRound(before, round).after;
  return [wind, dealer, honba, sticks];
};

test('base points', () => {
  assert.deepEqual(
    [value(1, 30), value(4, 30), value(4, 40), value(6, 30), value(13, 30), value(26, 30, 2)].map(basePoints),
    [240, 1920, 2000, 3000, 8000, 16000]
  );
});

test('ron, with honba and riichi sticks', () => {
  assert.deepEqual(deltas(table(4), win(2, [[1, 3, 30]])), [0, 3900, -3900, 0]);
  assert.deepEqual(deltas(table(4), win(1, [[0, 3, 30]])), [5800, -5800, 0, 0]);
  // Two honba (600), one stick from before and two declared this round.
  assert.deepEqual(
    deltas(table(4, { honba: 2, sticks: 1 }), win(2, [[1, 3, 30]], [1, 3])),
    [0, 3900 + 600 + 3000 - 1000, -4500, -1000]
  );
});

test('tsumo', () => {
  assert.deepEqual(deltas(table(4, { honba: 1 }), win(null, [[1, 3, 30]])), [-2100, 4300, -1100, -1100]);
  assert.deepEqual(deltas(table(4), win(null, [[0, 5, 30]])), [12000, -4000, -4000, -4000]);
});

test('three players: nobody pays the share of the missing north', () => {
  assert.deepEqual(deltas(table(3, { honba: 1 }), win(null, [[1, 5, 30]])), [-4100, 6200, -2100]);
  assert.deepEqual(deltas(table(3, { honba: 1 }), win(null, [[0, 5, 30]])), [8200, -4100, -4100]);
  assert.deepEqual(deltas(table(3, { honba: 1 }), win(2, [[1, 5, 30]])), [0, 8200, -8200]);
});

test('double ron: honba and sticks go to the first player after the discarder', () => {
  // Player 3 discards, so player 0 comes before player 2.
  assert.deepEqual(
    deltas(table(4, { honba: 1, sticks: 1 }), win(3, [[2, 1, 30], [0, 1, 30]])),
    [1500 + 300 + 1000, 0, 1000, -2800]
  );
  assert.deepEqual(next(table(4), win(3, [[2, 1, 30], [0, 1, 30]])), [0, 0, 1, 0]);
});

test('payments for tenpai at a draw', () => {
  assert.deepEqual(deltas(table(4), draw([1])), [-1000, 3000, -1000, -1000]);
  assert.deepEqual(deltas(table(4), draw([1, 2])), [-1500, 1500, 1500, -1500]);
  assert.deepEqual(deltas(table(4), draw([0, 1, 2])), [1000, 1000, 1000, -3000]);
  assert.deepEqual(deltas(table(4), draw([])), [0, 0, 0, 0]);
  assert.deepEqual(deltas(table(3), draw([1])), [-1000, 2000, -1000]);
  assert.deepEqual(deltas(table(3), draw([0, 1])), [1000, 1000, -2000]);
});

test('nagashi mangan replaces the tenpai payments and ignores honba', () => {
  assert.deepEqual(deltas(table(4, { honba: 3 }), draw([0], [], [1])), [-4000, 8000, -2000, -2000]);
});

test('a penalty is a reversed mangan and the round is played again', () => {
  const before = table(4, { honba: 2, sticks: 1, dealer: 1 });
  assert.deepEqual(deltas(before, { type: 'penalty', player: 0 }), [-8000, 4000, 2000, 2000]);
  assert.deepEqual(next(before, { type: 'penalty', player: 0 }), [0, 1, 2, 1]);
});

test('who deals next', () => {
  const before = table(4, { honba: 1, sticks: 1 });
  assert.deepEqual(next(before, win(1, [[0, 1, 30]])), [0, 0, 2, 0]);
  assert.deepEqual(next(before, win(0, [[1, 1, 30]])), [0, 1, 0, 0]);
  assert.deepEqual(next(before, draw([0], [0])), [0, 0, 2, 2]);
  assert.deepEqual(next(before, draw([1], [1])), [0, 1, 2, 2]);
  assert.deepEqual(next(before, { type: 'abort', riichi: [2] }), [0, 0, 2, 2]);
  assert.deepEqual(next(table(4, { dealer: 3 }), draw([])), [1, 0, 1, 0]);
  assert.deepEqual(next(table(3, { dealer: 2 }), draw([])), [1, 0, 1, 0]);
});

test('seat winds follow the dealer', () => {
  assert.deepEqual([0, 1, 2, 3].map(p => seatWind(p, table(4, { dealer: 1 }))), ['north', 'east', 'south', 'west']);
  assert.deepEqual([0, 1, 2].map(p => seatWind(p, table(3, { dealer: 1 }))), ['west', 'east', 'south']);
});

test('the end of a game', () => {
  const draws = count => Array.from({ length: count }, () => draw([]));
  const over = (...args) => replay(game(...args)).isOver;
  assert.deepEqual([over('four', draws(7)), over('four', draws(8))], [false, true]);
  assert.deepEqual([over('sanma', draws(5)), over('sanma', draws(6))], [false, true]);
  assert.equal(over('three', draws(3), { winds: 1 }), true);
  // Nobody has the target yet, so play goes on until someone does or the wind ends.
  assert.equal(over('four', draws(8), { extraWind: true }), false);
  assert.equal(over('four', [...draws(8), win(1, [[0, 5, 30]])], { extraWind: true }), true);
  assert.equal(over('four', draws(12), { extraWind: true }), true);

  const yakuman = [win(1, [[0, 13, 30, 1]])];
  assert.equal(over('four', yakuman), true);
  assert.equal(over('four', yakuman, { bust: false }), false);
});

test('the last dealer may stop when in first place', () => {
  const last = [draw([]), draw([]), draw([])];
  const stop = rounds => {
    const g = game('four', rounds, { winds: 1 });
    return dealerMayStop(replay(g), g.rules);
  };
  assert.equal(stop([...last, win(0, [[3, 5, 30]])]), true);
  assert.equal(stop([...last, win(0, [[3, 1, 30]])]), false);
  assert.equal(stop(last), false);
});

test('standings add up to zero, and leftover sticks go to first place', () => {
  const { rules } = game('four', []);
  const result = getStandings(table(4, { scores: [20000, 40000, 20000, 19000], sticks: 1 }), rules);
  assert.deepEqual(result.map(s => s.player), [1, 0, 2, 3]);
  assert.equal(result[0].score, 41000);
  assert.deepEqual(result.map(s => s.final), [51, 0, -20, -31]);
});

test('every finished round moves points without creating any', () => {
  let seed = 1;
  const random = n => (seed = (seed * 48271) % 2147483647) % n;
  for (const mode of ['four', 'sanma', 'three']) {
    const players = mode === 'four' ? 4 : 3;
    const some = () => [...Array(players).keys()].filter(() => random(2));
    const rounds = Array.from({ length: 300 }, () => {
      const player = random(players);
      const from = (player + 1 + random(players - 1)) % players;
      const han = 1 + random(13);
      return [
        win(random(2) ? from : null, [[player, han, 30 + 10 * random(5)]], some()),
        draw(some(), some()),
        { type: 'abort', riichi: some() },
        { type: 'penalty', player },
      ][random(4)];
    });
    const g = game(mode, rounds);
    for (const { before, after } of replay(g).results) {
      const total = t => t.scores.reduce((a, b) => a + b) + t.sticks * 1000;
      assert.equal(total(after), total(before));
    }
    assert.deepEqual(decodeGame(encodeGame(g)), g);
  }
});

test('fu choices', () => {
  assert.equal(possibleFu(1, true)[0], 30);
  assert.deepEqual(possibleFu(2, false).slice(0, 2), [25, 30]);
  assert.deepEqual(possibleFu(2, true).slice(0, 2), [20, 30]);
  assert.deepEqual(possibleFu(3, true).slice(0, 2), [20, 25]);
  assert.deepEqual(possibleFu(5, true), []);
});

const hand = {
  hand: ['9m', '9m', '9m', '4p', '0p', '6p', 'chun', 'chun'],
  winIndex: 4,
  melds: [
    { meld_type: 'pon', suit: 'honors', tiles: '555', is_open: true },
    { meld_type: 'kan', suit: 'sou', tiles: '0555', is_open: false },
  ],
  kita: 2,
  doraIndicators: ['1m', 'shaa'],
  uraDoraIndicators: ['9p'],
  yaku: [{ name: 'Yakuhai (haku)', han: 1 }, { name: 'Kita', han: 2 }, { name: 'Daisangen', han: 'Yakuman' }],
};
const detailed = {
  ...game('sanma', [
    { type: 'win', riichi: [0, 2], from: 2, wins: [{ player: 0, ...value(26, 40, 2), hand }] },
    { type: 'adjust', deltas: [-1200, 0, 100000] },
  ], { extraWind: true, bust: false, uma: 3 }),
  names: ['Aki', '小林', 'Zoë 🀄'], riichi: [1], dora: ['0p', 'pei'], ended: true,
};

test('a game survives being turned into a link', () => {
  const code = encodeGame(detailed);
  assert.match(code, /^[\w-]+$/);
  assert.deepEqual(decodeGame(code), detailed);
});

test('links from before the dora were stored still work, and are still made', () => {
  const old = 'ESae5II4k2bJhyJU3jFmTBuG-aph0JE2TbpEsBBWJF4IrBCDMNPSSabcIJu7gABDAvQg_BAgIA8D';
  const decoded = decodeGame(old);
  assert.deepEqual(decoded.names, ['Aki', 'Ben', 'Chloe', 'Dai']);
  assert.deepEqual(decoded.dora, []);
  assert.equal(encodeGame(decoded), old);
});

test('damaged links are refused', () => {
  const code = encodeGame(detailed);
  const damaged = ['', 'A', 'hello', code.slice(0, -1), code.slice(0, 20), `${code}A`,
    code.replace(code[10], code[10] === 'A' ? 'B' : 'A')];
  for (const text of damaged) assert.throws(() => decodeGame(text), BadCodeError);
});

test('a full game with every hand makes a link of reasonable length', () => {
  const round = { type: 'win', riichi: [0], from: 2, wins: [{ player: 0, ...value(3, 40), hand }] };
  assert.ok(encodeGame(game('four', Array(12).fill(round))).length < 1000);
});

test('every yaku can be stored in a link', () => {
  assert.deepEqual([...YAKU_CODES].sort(), Object.keys(YAKU_NAMES).sort());
});
