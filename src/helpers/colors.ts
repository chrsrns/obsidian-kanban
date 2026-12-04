import { colord, getFormat } from 'colord';

const allowedFormats = new Set(['hex', 'rgb', 'hsl']);
const colorKeys = ['color', 'backgroundColor'] as const;

export function normalizeColorValue(value: unknown): string | null {
  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  const format = getFormat(trimmed);
  const parsed = colord(trimmed);

  if (!parsed.isValid() || !allowedFormats.has(format || '')) return null;

  const rgba = parsed.toRgb();
  return `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})`;
}

export function sanitizeColorConfig<T extends Record<string, any>>(config: T): T {
  const copy = { ...config };

  colorKeys.forEach((key) => {
    const normalized = normalizeColorValue(copy[key]);
    if (normalized) {
      (copy as Record<string, unknown>)[key] = normalized;
    } else {
      delete copy[key];
    }
  });

  return copy;
}
