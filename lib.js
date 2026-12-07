(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.VernierLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }

  function leastCount(divisions) {
    if (!fin(divisions) || (divisions !== 10 && divisions !== 20 && divisions !== 50)) {
      return { ok: false, reason: 'The vernier scale has 10, 20 or 50 divisions.' };
    }
    return { ok: true, value: 1 / divisions };
  }

  // Vernier caliper: main scale in mm, plus the vernier division that lines up.
  function vernier(mainMm, division, divisions, zeroError) {
    var lc = leastCount(divisions);
    if (!lc.ok) return lc;
    if (!fin(mainMm) || mainMm < 0) return { ok: false, reason: 'The main scale reading must be zero or more millimetres.' };
    if (!fin(division) || division < 0 || division > divisions) return { ok: false, reason: 'The vernier division must be between 0 and ' + divisions + '.' };
    if (!fin(zeroError)) return { ok: false, reason: 'The zero error must be a number (use 0 when there is none).' };
    var raw = mainMm + division * lc.value;
    return {
      ok: true, leastCount: lc.value, raw: raw, corrected: raw - zeroError,
      vernierPart: division * lc.value, zeroError: zeroError, divisions: divisions, division: division
    };
  }

  // Micrometer screw gauge: sleeve reading in mm, thimble division in hundredths.
  function micrometer(sleeveMm, thimble, zeroError) {
    if (!fin(sleeveMm) || sleeveMm < 0) return { ok: false, reason: 'The sleeve reading must be zero or more millimetres.' };
    if (!fin(thimble) || thimble < 0 || thimble > 50) return { ok: false, reason: 'The thimble division must be between 0 and 50.' };
    if (!fin(zeroError)) return { ok: false, reason: 'The zero error must be a number (use 0 when there is none).' };
    var raw = sleeveMm + thimble * 0.01;
    return { ok: true, leastCount: 0.01, raw: raw, corrected: raw - zeroError, thimblePart: thimble * 0.01, zeroError: zeroError, thimble: thimble };
  }

  // The other way round: which divisions give this reading.
  function fromValue(valueMm, divisions) {
    var lc = leastCount(divisions);
    if (!lc.ok) return lc;
    if (!fin(valueMm) || valueMm < 0) return { ok: false, reason: 'The reading must be zero or more millimetres.' };
    var main = Math.floor(valueMm + 1e-9);
    var division = Math.round((valueMm - main) / lc.value);
    if (division >= divisions) { main += 1; division = 0; }
    return { ok: true, main: main, division: division, leastCount: lc.value, rebuilt: main + division * lc.value };
  }

  function zeroErrorInfo(readingAtZero, divisions) {
    var lc = leastCount(divisions);
    if (!lc.ok) return lc;
    if (!fin(readingAtZero)) return { ok: false, reason: 'Type the reading you get when the jaws are closed.' };
    var correction = -readingAtZero;
    return {
      ok: true, err: readingAtZero, correction: correction,
      type: Math.abs(readingAtZero) < 1e-12 ? 'none' : (readingAtZero > 0 ? 'positive zero error: subtract it' : 'negative zero error: add it'),
      divisionsOff: Math.round(readingAtZero / lc.value)
    };
  }

  return { leastCount: leastCount, vernier: vernier, micrometer: micrometer, fromValue: fromValue, zeroErrorInfo: zeroErrorInfo };
});
