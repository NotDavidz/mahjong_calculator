import assert from 'node:assert/strict';
import test from 'node:test';

import { decodeSeats, defaultSeats, encodeSeats, moveGap, turnSeats } from '../src/lib/seats.ts';

test('any side can be left empty, moving as few players as possible', () => {
  const seats = defaultSeats(3);
  assert.equal(encodeSeats(seats), '012-');
  assert.equal(encodeSeats(moveGap(seats, 0)), '-120');
  assert.equal(encodeSeats(moveGap(seats, 2)), '01-2');
  assert.equal(encodeSeats(moveGap(seats, 1)), '0-12');
  assert.deepEqual(moveGap(seats, 3), seats);
});

test('all twelve arrangements can be reached, and all keep the turn order', () => {
  const found = new Set();
  const visit = seats => {
    const code = encodeSeats(seats);
    if (found.has(code)) return;
    found.add(code);
    // Decoding rejects any other turn order.
    assert.deepEqual(decodeSeats(code, 3), seats);
    visit(turnSeats(seats));
    for (const side of [0, 1, 2, 3]) visit(moveGap(seats, side));
  };
  visit(defaultSeats(3));
  assert.equal(found.size, 12);
});

test('four players can only turn', () => {
  let seats = defaultSeats(4);
  for (const code of ['3012', '2301', '1230', '0123']) {
    seats = turnSeats(seats);
    assert.equal(encodeSeats(seats), code);
  }
});

test('unusable saved seats fall back to the usual ones', () => {
  for (const code of [null, '', '021-', '0123', '01--', '0121', 'abcd', '012-3']) {
    assert.deepEqual(decodeSeats(code, 3), defaultSeats(3));
  }
  assert.deepEqual(decodeSeats('012-', 4), defaultSeats(4));
});
