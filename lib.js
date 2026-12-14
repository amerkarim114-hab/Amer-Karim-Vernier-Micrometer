/**
 * Vernier caliper and micrometer readings, with the zero error correction.
 * Least counts: the vernier is 1/10, 1/20 or 1/50 mm; the micrometer thimble is 0.01 mm.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VernierLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const EPSILON = 1e-9;
  const DIVISION_CHOICES = [10, 20, 50];

  /** Round half away from zero, so every language agrees on 2.5 -> 3. */
  function roundHalfAway(value) {
    return Math.sign(value) * Math.floor(Math.abs(value) + 0.5);
  }

  function assertNumbers(values) {
    for (const value of values) {
      if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError('INVALID_INPUT');
    }
  }

  function leastCount(divisions) {
    assertNumbers([divisions]);
    if (!DIVISION_CHOICES.includes(divisions)) throw new RangeError('BAD_DIVISIONS');
    return 1 / divisions;
  }

  /** Main scale plus the vernier division that lines up, then the zero error taken off. */
  function vernier(mainMm, division, divisions, zeroError) {
    const count = leastCount(divisions);
    assertNumbers([mainMm, division, zeroError]);
    if (mainMm < 0) throw new RangeError('INVALID_INPUT');
    if (division < 0 || division > divisions) throw new RangeError('INVALID_INPUT');
    const vernierPart = division * count;
    const raw = mainMm + vernierPart;
    return {
      divisions,
      leastCount: count,
      mainScale: mainMm,
      division,
      vernierPart,
      raw,
      zeroError,
      corrected: raw - zeroError
    };
  }

  /** Sleeve reading plus the thimble division in hundredths, then the zero error taken off. */
  function micrometer(sleeveMm, thimble, zeroError) {
    assertNumbers([sleeveMm, thimble, zeroError]);
    if (sleeveMm < 0) throw new RangeError('INVALID_INPUT');
    if (thimble < 0 || thimble > 50) throw new RangeError('INVALID_INPUT');
    const thimblePart = thimble * 0.01;
    const raw = sleeveMm + thimblePart;
    return { leastCount: 0.01, sleeve: sleeveMm, thimble, thimblePart, raw, zeroError, corrected: raw - zeroError };
  }

  /** The other way round: which scale readings produce this measurement. */
  function fromValue(valueMm, divisions) {
    const count = leastCount(divisions);
    assertNumbers([valueMm]);
    if (valueMm < 0) throw new RangeError('INVALID_INPUT');
    let main = Math.floor(valueMm + EPSILON);
    let division = roundHalfAway((valueMm - main) / count);
    if (division >= divisions) {
      main += 1;
      division = 0;
    }
    return { main, division, leastCount: count, rebuilt: main + division * count };
  }

  /** What a reading taken with the jaws closed means for every later reading. */
  function zeroErrorInfo(readingAtZero, divisions) {
    const count = leastCount(divisions);
    assertNumbers([readingAtZero]);
    const correction = -readingAtZero;
    return {
      reading: readingAtZero,
      correction,
      divisionsOff: roundHalfAway(readingAtZero / count),
      kind: Math.abs(readingAtZero) < EPSILON ? 'none' : (readingAtZero > 0 ? 'positive' : 'negative')
    };
  }

  /** One entry point for every language: mode, numbers in, array of numbers out. */
  function calculate(mode, values) {
    assertNumbers(values);
    if (mode === 'vernier') {
      if (values.length !== 4) throw new RangeError('INVALID_INPUT');
      const result = vernier(values[0], values[1], values[2], values[3]);
      return [result.leastCount, result.vernierPart, result.raw, result.corrected];
    }
    if (mode === 'micro') {
      if (values.length !== 3) throw new RangeError('INVALID_INPUT');
      const result = micrometer(values[0], values[1], values[2]);
      return [result.thimblePart, result.raw, result.corrected];
    }
    if (mode === 'fromvalue') {
      if (values.length !== 2) throw new RangeError('INVALID_INPUT');
      const result = fromValue(values[0], values[1]);
      return [result.main, result.division, result.rebuilt];
    }
    if (mode === 'zero') {
      if (values.length !== 2) throw new RangeError('INVALID_INPUT');
      const result = zeroErrorInfo(values[0], values[1]);
      return [result.correction, result.divisionsOff];
    }
    throw new RangeError('UNKNOWN_MODE');
  }

  return { DIVISION_CHOICES, leastCount, vernier, micrometer, fromValue, zeroErrorInfo, calculate };
});
