import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const V = require('./lib.js');

const near = (actual, expected, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)),
    `${actual} is not within ${tolerance} of ${expected}`);

test('the least count is one over the number of divisions', () => {
  near(V.leastCount(10), 0.1);
  near(V.leastCount(20), 0.05);
  near(V.leastCount(50), 0.02);
  assert.throws(() => V.leastCount(25), /BAD_DIVISIONS/);
  assert.throws(() => V.leastCount(0), /BAD_DIVISIONS/);
});

test('the page default: main scale 12 mm, division 7 of 10', () => {
  const r = V.vernier(12, 7, 10, 0);
  near(r.leastCount, 0.1);
  near(r.vernierPart, 0.7);
  near(r.raw, 12.7);
  near(r.corrected, 12.7);
});

test('a positive zero error is subtracted and a negative one added', () => {
  near(V.vernier(12, 7, 10, 0.1).corrected, 12.6);
  near(V.vernier(12, 7, 10, -0.1).corrected, 12.8);
  near(V.micrometer(4.5, 32, 0.02).corrected, 4.8);
  near(V.micrometer(4.5, 32, -0.02).corrected, 4.84);
});

test('the micrometer default: sleeve 4.5 mm, thimble 32', () => {
  const r = V.micrometer(4.5, 32, 0);
  near(r.leastCount, 0.01);
  near(r.thimblePart, 0.32);
  near(r.raw, 4.82);
  assert.equal(r.corrected, r.raw);
});

test('a reading outside the scale is refused', () => {
  assert.throws(() => V.vernier(12, 11, 10, 0), /INVALID_INPUT/);
  assert.throws(() => V.vernier(-1, 7, 10, 0), /INVALID_INPUT/);
  assert.throws(() => V.micrometer(4.5, 51, 0), /INVALID_INPUT/);
  assert.throws(() => V.micrometer(-0.5, 32, 0), /INVALID_INPUT/);
  assert.throws(() => V.vernier(12, 7, 10, NaN), /INVALID_INPUT/);
});

test('working backwards gives the divisions that produce a reading', () => {
  const back = V.fromValue(12.7, 10);
  assert.equal(back.main, 12);
  assert.equal(back.division, 7);
  near(back.rebuilt, 12.7);
  const twenty = V.fromValue(12.35, 20);
  assert.equal(twenty.main, 12);
  assert.equal(twenty.division, 7);
  near(twenty.rebuilt, 12.35);
  const round = V.fromValue(13, 10);
  assert.equal(round.main, 13);
  assert.equal(round.division, 0);
});

test('a zero error is named and turned into a correction', () => {
  const positive = V.zeroErrorInfo(0.05, 50);
  near(positive.correction, -0.05);
  assert.equal(positive.kind, 'positive');
  assert.equal(positive.divisionsOff, 3);
  const negative = V.zeroErrorInfo(-0.1, 10);
  near(negative.correction, 0.1);
  assert.equal(negative.kind, 'negative');
  assert.equal(negative.divisionsOff, -1);
  assert.equal(V.zeroErrorInfo(0, 10).kind, 'none');
});

test('every mode returns the number of values the CLI prints', () => {
  assert.equal(V.calculate('vernier', [12, 7, 10, 0]).length, 4);
  assert.equal(V.calculate('micro', [4.5, 32, 0]).length, 3);
  assert.equal(V.calculate('fromvalue', [12.7, 10]).length, 3);
  assert.equal(V.calculate('zero', [0.05, 50]).length, 2);
  assert.throws(() => V.calculate('nope', [1]), /UNKNOWN_MODE/);
  assert.throws(() => V.calculate('vernier', [12, 7, 10]), /INVALID_INPUT/);
});
