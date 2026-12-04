import { moment } from 'obsidian';
import { describe, expect, it } from 'vitest';

import { getDateColorFn, getTagColorFn } from 'src/components/helpers';
import { normalizeColorValue, sanitizeColorConfig } from 'src/helpers/colors';

describe('color oracle', () => {
  it.each(['#fff', ' #abc ', 'rgb(1, 2, 3)', 'hsl(120, 50%, 50%)'])(
    'accepts hex/rgb/hsl input %s',
    (input) => {
      expect(normalizeColorValue(input)).toMatch(/^rgba\(/);
    }
  );

  it('pins colord rounding and alpha precision', () => {
    expect(normalizeColorValue('rgb(10.5,20.5,30.5)')).toBe('rgba(11, 21, 31, 1)');
    expect(normalizeColorValue('rgba(1,2,3,0.123456789)')).toBe('rgba(1, 2, 3, 0.123)');
  });

  it.each(['red', 'var(--accent)', '', 'not-a-color'])('rejects invalid string %s', (input) => {
    expect(normalizeColorValue(input)).toBeNull();
  });

  it.each([null, undefined, 1, {}, []])('rejects non-string input %s without throwing', (input) => {
    expect(() => normalizeColorValue(input)).not.toThrow();
    expect(normalizeColorValue(input)).toBeNull();
  });

  it('sanitizes tag accessor results without mutating settings', () => {
    const source = { tagKey: '#x', color: 'red', backgroundColor: '#fff' };
    const result = getTagColorFn([source])('#x');

    expect('color' in result).toBe(false);
    expect(result.backgroundColor).toBe('rgba(255, 255, 255, 1)');
    expect(source.color).toBe('red');
  });

  it('sanitizes date accessor results without mutating settings', () => {
    const source = { isToday: true, color: 'red', backgroundColor: '#fff' };
    const result = getDateColorFn([source])(moment());

    expect('color' in result).toBe(false);
    expect(result.backgroundColor).toBe('rgba(255, 255, 255, 1)');
    expect(source.color).toBe('red');
  });

  it('returns shallow sanitized copies with invalid keys absent', () => {
    const source = {
      tagKey: '#x',
      color: 'red',
      backgroundColor: '#fff',
      nested: { keep: true },
    };
    const sanitized = sanitizeColorConfig(source);

    expect(sanitized).not.toBe(source);
    expect(sanitized.tagKey).toBe('#x');
    expect(sanitized.nested).toBe(source.nested);
    expect('color' in sanitized).toBe(false);
    expect(sanitized.backgroundColor).toBe('rgba(255, 255, 255, 1)');
    expect(source.color).toBe('red');
  });
});
