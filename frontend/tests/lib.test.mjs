import assert from 'node:assert/strict';
import test from 'node:test';

import { TRANSLATIONS } from '../src/i18n/translations.ts';
import { YAKU_NAMES } from '../src/i18n/yaku.ts';
import {
  buildScoreRequest,
  DEFAULT_CONTEXT,
  formatPoints,
  getScoreTier,
  getTierLabel,
} from '../src/lib/scoring.ts';
import { groupBySuit, meldDisplayTiles, meldFromTile, toDoraIndicator } from '../src/lib/tiles.ts';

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
  const open = buildScoreRequest(['1m'], '1m', [meld], context);
  assert.deepEqual(
    [open.is_riichi, open.is_ippatsu, open.is_first_turn_win, open.ura_dora_indicators],
    [false, false, false, []]
  );
  assert.equal(open.closed_honors, '777');

  const closed = buildScoreRequest(['1m'], '1m', [], context);
  assert.deepEqual([closed.is_riichi, closed.is_ippatsu, closed.is_first_turn_win], [true, true, true]);
});

test('score tiers', () => {
  const tier = (han, fu, yaku = []) => getScoreTier({ han, fu, yaku });
  assert.deepEqual(
    [tier(3, 60), tier(3, 70), tier(4, 30), tier(4, 40), tier(6, 30), tier(8, 30), tier(11, 30), tier(13, 30)],
    [null, 'mangan', null, 'mangan', 'haneman', 'baiman', 'sanbaiman', 'countedYakuman']
  );
  assert.equal(tier(26, 30, [yakuman]), 'yakuman');
  // One yaku that is worth two yakuman.
  assert.equal(getTierLabel('yakuman', 26, t), 'Double Yakuman');
  assert.equal(getTierLabel('yakuman', 13, t), 'Yakuman');
});

test('points are shown per payer', () => {
  const result = { points: 1500, additional_points: 900 };
  assert.equal(formatPoints(result, DEFAULT_CONTEXT, t), '1500 pts');
  assert.equal(formatPoints(result, { ...DEFAULT_CONTEXT, isTsumo: true }, t), '1500 pts ALL');
  assert.equal(
    formatPoints(result, { ...DEFAULT_CONTEXT, isTsumo: true, seatWind: 'south' }, t),
    '900 / 1500 pts'
  );
});

test('English yaku names all read "Meaning (Romaji)"', () => {
  for (const { en, zh } of Object.values(YAKU_NAMES)) {
    assert.match(en, /^[A-Z][A-Za-z -]+ \([A-Z][A-Za-z ]+\)$/);
    assert.doesNotMatch(zh, /[A-Za-z]/);
  }
});
