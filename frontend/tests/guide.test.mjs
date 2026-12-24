import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { RULES } from '../src/i18n/rules.ts';
import { YAKU_NAMES } from '../src/i18n/yaku.ts';
import { tilesMissing } from '../src/lib/tiles.ts';
import { parseMeld, parseTiles } from '../src/lib/yaku-guide.ts';

// The hands themselves are scored by backend/tests/test_yaku_guide.py.
const guide = JSON.parse(readFileSync(new URL('../src/data/yaku-guide.json', import.meta.url), 'utf8'));

test('every yaku the app can score is explained', () => {
  const leftOut = [
    // Covered by the value tiles entry.
    /^Yakuhai/,
    // Covered by the rules on dora.
    /Dora$|^Kita$/,
    // Local yaku the app never scores.
    /Open Riichi|^Daisharin$|^Daichisei$|^Sashikomi$|^Paarenchan$|^Renhou \(yakuman\)$/,
  ];
  const explained = guide.map(entry => entry.yaku);
  const missing = Object.keys(YAKU_NAMES).filter(
    name => !explained.includes(name) && !leftOut.some(pattern => pattern.test(name))
  );
  assert.deepEqual(missing, []);
  assert.equal(new Set(explained).size, explained.length);
});

test('example hands are complete and contain their winning tile', () => {
  for (const { yaku, example } of guide.filter(entry => entry.example)) {
    const hand = parseTiles(example.hand);
    assert.equal(tilesMissing(hand, (example.melds ?? []).map(parseMeld)), 0, yaku);
    assert.ok(hand.includes(parseTiles(example.win)[0]), yaku);
  }
});

test('both languages cover the same rules', () => {
  const shape = ({ rules, fu, fuSets, fuNotes }) => [
    rules.map(section => section.blocks.map(block => block.tiles ?? 'text')),
    fu.map(row => row.fu), fuSets.rows.map(row => row.slice(1)), fuNotes.length,
  ];
  assert.deepEqual(shape(RULES.zh), shape(RULES.en));
});
