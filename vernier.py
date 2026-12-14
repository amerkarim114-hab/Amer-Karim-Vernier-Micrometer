"""Vernier caliper and micrometer readings in Python, the same modes and formulas as lib.js."""
import math
import sys
from math import isfinite

EPSILON = 1e-9
DIVISION_CHOICES = (10, 20, 50)


def round_half_away(value):
    return math.copysign(math.floor(abs(value) + 0.5), value)


def least_count(divisions):
    if divisions not in DIVISION_CHOICES:
        raise ValueError('BAD_DIVISIONS')
    return 1 / divisions


def vernier(main_mm, division, divisions, zero_error):
    count = least_count(divisions)
    if main_mm < 0 or division < 0 or division > divisions:
        raise ValueError('INVALID_INPUT')
    vernier_part = division * count
    raw = main_mm + vernier_part
    return count, vernier_part, raw, raw - zero_error


def micrometer(sleeve_mm, thimble, zero_error):
    if sleeve_mm < 0 or thimble < 0 or thimble > 50:
        raise ValueError('INVALID_INPUT')
    thimble_part = thimble * 0.01
    raw = sleeve_mm + thimble_part
    return thimble_part, raw, raw - zero_error


def from_value(value_mm, divisions):
    count = least_count(divisions)
    if value_mm < 0:
        raise ValueError('INVALID_INPUT')
    main = int(value_mm + EPSILON)
    division = int(round_half_away((value_mm - main) / count))
    if division >= divisions:
        main += 1
        division = 0
    return main, division, main + division * count


def zero_error_info(reading_at_zero, divisions):
    count = least_count(divisions)
    correction = -reading_at_zero
    return correction, int(round_half_away(reading_at_zero / count))


def calculate(mode, values):
    if not all(isfinite(v) for v in values):
        raise ValueError('INVALID_INPUT')
    if mode == 'vernier':
        if len(values) != 4:
            raise ValueError('INVALID_INPUT')
        return list(vernier(values[0], values[1], values[2], values[3]))
    if mode == 'micro':
        if len(values) != 3:
            raise ValueError('INVALID_INPUT')
        return list(micrometer(values[0], values[1], values[2]))
    if mode == 'fromvalue':
        if len(values) != 2:
            raise ValueError('INVALID_INPUT')
        return list(from_value(values[0], values[1]))
    if mode == 'zero':
        if len(values) != 2:
            raise ValueError('INVALID_INPUT')
        return list(zero_error_info(values[0], values[1]))
    raise ValueError('UNKNOWN_MODE')


def main(lines):
    for line in lines:
        parts = line.split()
        if not parts:
            continue
        mode, tokens = parts[0], parts[1:]
        try:
            try:
                values = [float(token) for token in tokens]
            except ValueError:
                raise ValueError('INVALID_INPUT')
            print('OK', *[repr(v) for v in calculate(mode, values)])
        except ValueError as error:
            print('ERROR', error.args[0])


if __name__ == '__main__':
    main(sys.stdin.read().splitlines())
