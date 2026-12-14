/**
 * Page wiring: read the fields, ask the library, print the numbers.
 * Every calculation lives in lib.js, so the tests and the page share one implementation.
 */
const { vernier, micrometer, zeroErrorInfo } = globalThis.VernierLib;

const MESSAGES = {
  INVALID_INPUT: 'Type a number in every field, with the readings zero or more.',
  BAD_DIVISIONS: 'The vernier scale has 10, 20 or 50 divisions.',
  UNKNOWN_MODE: 'That calculation is not part of this tool.'
};

function format(value) {
  if (!Number.isFinite(value)) return '—';
  const rounded = Number(value.toFixed(3));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function number(id) {
  const raw = document.getElementById(id).value;
  if (String(raw).trim() === '') throw new RangeError('INVALID_INPUT');
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new RangeError('INVALID_INPUT');
  return value;
}

const whole = id => Number(document.getElementById(id).value);

function show(id, rows) {
  const box = document.getElementById(id);
  box.replaceChildren();
  for (const [label, text] of rows) {
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = text;
    box.append(term, detail);
  }
  box.hidden = false;
}

function run(id, work) {
  try {
    show(id, work());
  } catch (error) {
    const box = document.getElementById(id);
    box.replaceChildren();
    const term = document.createElement('dt');
    term.textContent = 'Problem';
    const detail = document.createElement('dd');
    detail.className = 'error';
    detail.textContent = MESSAGES[error.message] || 'That calculation could not be done.';
    box.append(term, detail);
    box.hidden = false;
  }
}

document.getElementById('btnVern').addEventListener('click', () => {
  run('outVern', () => {
    const result = vernier(number('vm'), number('vd'), whole('vdiv'), number('vz'));
    return [
      ['Least count', `${format(result.leastCount)} mm`],
      ['Vernier part', `${format(result.vernierPart)} mm (${result.division} × ${format(result.leastCount)})`],
      ['Reading before correction', `${format(result.raw)} mm`],
      ['Zero error', `${format(result.zeroError)} mm`],
      ['Corrected reading', `${format(result.corrected)} mm`]
    ];
  });
});

document.getElementById('btnMicro').addEventListener('click', () => {
  run('outMicro', () => {
    const result = micrometer(number('ms'), number('mt'), number('mz'));
    return [
      ['Least count', `${format(result.leastCount)} mm`],
      ['Thimble part', `${format(result.thimblePart)} mm (${result.thimble} × 0.01)`],
      ['Reading before correction', `${format(result.raw)} mm`],
      ['Zero error', `${format(result.zeroError)} mm`],
      ['Corrected reading', `${format(result.corrected)} mm`]
    ];
  });
});

document.getElementById('btnZero').addEventListener('click', () => {
  run('outZero', () => {
    const result = zeroErrorInfo(number('zr'), whole('zdiv'));
    const kind = {
      none: 'no zero error',
      positive: 'positive zero error: subtract it from every reading',
      negative: 'negative zero error: add it back to every reading'
    }[result.kind];
    return [
      ['Reading at zero', `${format(result.reading)} mm`],
      ['Correction to apply', `${format(result.correction)} mm`],
      ['What it is', kind],
      ['Divisions it is off by', String(result.divisionsOff)]
    ];
  });
});
