import assert from 'node:assert/strict';
import test from 'node:test';

import { TRANSLATIONS } from '../src/i18n/translations.ts';
import { YAKU_NAMES } from '../src/i18n/yaku.ts';
import {
  buildScoreRequest,
  countYakuman,
  DEFAULT_CONTEXT,
  getPayments,
  getScoreTier,
  getTierLabel,
} from '../src/lib/scoring.ts';
import {
  groupBySuit,
  isTile,
  isUsedUp,
  meldDisplayTiles,
  meldFromTile,
  sortTiles,
  tilesMissing,
  toDoraIndicator,
} from '../src/lib/tiles.ts';

const t = TRANSLATIONS.en;
const yakuman = { name: 'Dai Suushii', han: 'Yakuman' };

test('tiles are grouped by suit with red fives in place', () => {
  assert.deepEqual(groupBySuit(['6m', '0m', '4m', 'chun', 'ton']), {
    man: '406', pin: '', sou: '', honors: '17',
  });
});

test('dora indicators use the API format', () => {
  assert.deepEqual(['chun', '0p', '3s'].map(toDoraIndicator), ['7z', '5p', '3s']);
});

test('melds are built from their first tile', () => {
  assert.equal(meldFromTile('pon', '0s').meld.tiles, '055');
  assert.equal(meldFromTile('chi', '7m').meld.tiles, '789');
  assert.equal(meldFromTile('chi', '8m').error, 'chiStart');
  assert.equal(meldFromTile('chi', 'ton').error, 'honorChi');
  assert.equal(meldFromTile('chi', '0p').redFiveOptions.length, 3);
});

test('a closed kan shows its red five', () => {
  const { meld } = meldFromTile('ankan', '0p');
  assert.deepEqual(meldDisplayTiles(meld), ['back', '0p', '5p', 'back']);
});

test('options hidden by an open meld are not sent', () => {
  const context = {
    ...DEFAULT_CONTEXT,
    riichi: 'riichi', isIppatsu: true, isFirstTurnWin: true, isTsumo: true, uraDoraIndicators: ['1m'],
  };
  const { meld } = meldFromTile('pon', 'chun');
  const open = buildScoreRequest({ hand: ['1m'], melds: [meld], kita: 0 }, '1m', context);
  assert.deepEqual(
    [open.is_riichi, open.is_ippatsu, open.is_first_turn_win, open.ura_dora_indicators],
    [false, false, false, []]
  );
  assert.equal(open.closed_honors, '777');

  const closed = buildScoreRequest({ hand: ['1m'], melds: [], kita: 0 }, '1m', context);
  assert.deepEqual([closed.is_riichi, closed.is_ippatsu, closed.is_first_turn_win], [true, true, true]);
});

test('score tiers', () => {
  const tier = (han, fu, yakuman = 0) => getScoreTier({ han, fu, yakuman });
  assert.deepEqual(
    [tier(3, 60), tier(3, 70), tier(4, 30), tier(4, 40), tier(6, 30), tier(8, 30), tier(11, 30), tier(13, 30)],
    [null, 'mangan', null, 'mangan', 'haneman', 'baiman', 'sanbaiman', 'countedYakuman']
  );
  assert.equal(tier(26, 30, 2), 'yakuman');
  // One yaku that is worth two yakuman.
  assert.equal(countYakuman({ han: 26, yaku: [yakuman] }), 2);
  assert.equal(countYakuman({ han: 13, yaku: [] }), 0);
  assert.equal(getTierLabel('yakuman', { yakuman: 2 }, t), 'Double Yakuman');
  assert.equal(getTierLabel('yakuman', { yakuman: 1 }, t), 'Yakuman');
});

test('payments and total', () => {
  const pay = (points, additional_points, context) =>
    getPayments({ points, additional_points }, { ...DEFAULT_CONTEXT, ...context });
  assert.deepEqual(pay(3900, 0, {}), { total: 3900, payments: [] });
  assert.equal(pay(4000, 4000, { isTsumo: true }).total, 12000);
  assert.equal(pay(4000, 4000, { isTsumo: true, mode: 'sanma' }).total, 8000);
  assert.deepEqual(pay(1500, 900, { isTsumo: true, seatWind: 'south' }), {
    total: 3300,
    payments: [{ wind: 'east', points: 1500 }, { wind: 'west', points: 900 }, { wind: 'north', points: 900 }],
  });
});

test('hand helpers', () => {
  const { meld } = meldFromTile('kan', '1m');
  assert.equal(tilesMissing(Array(11).fill('2m'), [meld]), 0);
  assert.equal(tilesMissing([], []), 14);
  assert.deepEqual(sortTiles(['chun', '6p', '0p', '5p', '1m']), ['1m', '5p', '0p', '6p', 'chun']);
  assert.equal(isUsedUp('0p', ['5p', '5p', '5p', '0p']), true);
  assert.equal(isUsedUp('5p', ['5p', '5p', '5s', '0p']), false);
});

test('English yaku names all read "Meaning (Romaji)"', () => {
  for (const { en, zh } of Object.values(YAKU_NAMES)) {
    assert.match(en, /^[A-Z][A-Za-z -]+ \([A-Z][A-Za-z ]+\)$/);
    assert.doesNotMatch(zh, /[A-Za-z]/);
  }
});

test('a face-down tile is not one a player can hold', () => {
  assert.deepEqual(['back', '0p', 'chun', '1m'].filter(isTile), ['0p', 'chun', '1m']);
});
