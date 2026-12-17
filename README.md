<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim — Vernier Caliper and Micrometer

Read a vernier caliper and a micrometer screw gauge the way the practical exam asks: main scale plus
the division that lines up, then the zero error taken off. Built by **Amer Karim** for Thanawiya
practical work.

- Live page: https://amerkarim114-hab.github.io/Amer-Karim-Vernier-Micrometer/
- Source: https://github.com/amerkarim114-hab/Amer-Karim-Vernier-Micrometer

## What it answers

| Panel | Question | How it is worked out |
|---|---|---|
| 1 | Vernier caliper reading | main scale + (division that lines up × least count), then minus the zero error; the least count is 1/10, 1/20 or 1/50 mm |
| 2 | Micrometer reading | sleeve + (thimble division × 0.01 mm), then minus the zero error |
| 3 | Zero error | a reading taken with the jaws closed: a positive error is subtracted from every reading, a negative one is added, and it says how many divisions it is off by |

## Run it in four languages

```bash
node cli.mjs vernier 12 7 10 0
python3 vernier.py vernier 12 7 10 0
g++ -std=c++17 -O2 vernier.cpp -o vernier && ./vernier vernier 12 7 10 0
java Vernier.java vernier 12 7 10 0
```

Modes: `vernier <main_mm> <division> <divisions> <zero_error>`,
`micro <sleeve_mm> <thimble> <zero_error>`, `fromvalue <reading_mm> <divisions>`,
`zero <reading_at_zero> <divisions>`. Good lines start with `OK`; refused input starts with `ERROR`
and the reason (`INVALID_INPUT`, `BAD_DIVISIONS`, `UNKNOWN_MODE`).

## Tests

```bash
npm test            # node --test: 8 tests against lib.js
python3 verify.py   # the stored fixtures in all four languages
```

The tests use the page's own defaults and check them by hand: main scale 12 mm with division 7 of 10
is 12.7 mm, and a zero error of +0.1 gives 12.6 while −0.1 gives 12.8; sleeve 4.5 mm with thimble 32
is 4.82 mm; 12.7 mm read backwards is main 12 with division 7; a zero reading of 0.05 mm on a 50
division scale is three divisions off and its correction is −0.05 mm.

## Rounding halves

A division that lands exactly on a half is rounded away from zero, the same way in all four
languages, so a 0.05 mm reading on a 50-division scale counts as 3 divisions off and not 2. Each
implementation says which call it uses:

- JavaScript: `Math.sign(x) * Math.floor(Math.abs(x) + 0.5)` in `lib.js`
- Python: `math.copysign(math.floor(abs(x) + 0.5), x)` in `vernier.py`
- C++: `std::round`, which is defined as half away from zero, in `vernier.cpp`
- Java: `Math.copySign(Math.floor(Math.abs(x) + 0.5), x)` in `Vernier.java`, because `Math.rint`
  rounds halves to even and would give 2 here

`cases.json` keeps the fixture that exposed this (`zero 0.05 50`), so the rule stays tested.

## What it refuses instead of answering

- A vernier scale that is not 10, 20 or 50 divisions.
- A division beyond the scale, a negative scale reading, a thimble above 50, or a field that is not a number.

## Layout

```
index.html         the three panels
style.css          the styling
app.mjs            reads the fields, calls lib.js, prints the numbers
lib.js             the readings (browser global VernierLib, or require in Node)
cli.mjs            the same readings from a terminal
vernier.py         Python version
vernier.cpp        C++ version
Vernier.java       Java version
cases.json         the shared fixtures
verify.py          runs the fixtures in four languages
vernier.test.mjs   the node:test suite
```

## Limits

- One reading at a time; it does not average repeated readings or compute an uncertainty.
- The vernier part is taken from the division you type; it does not look at a picture of the scale.
- The page rounds to 3 decimals; the CLI prints full precision.

By Amer Karim.
