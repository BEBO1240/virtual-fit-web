import {palette, SWATCHES} from '../data/palette';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/**
 * Turns "#abc", "abc" or "#AABBCC" into "#AABBCC".
 * Returns null when the text is not a valid hex colour.
 */
export function normalizeHex(input: string): string | null {
  let hex = input.trim();
  if (!hex.startsWith('#')) hex = `#${hex}`;

  if (/^#[0-9a-fA-F]{6}$/.test(hex)) return hex.toUpperCase();

  if (/^#[0-9a-fA-F]{3}$/.test(hex)) {
    const [, r, g, b] = hex;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }

  return null;
}

export function hexToRgb(hex: string): Rgb {
  const clean = normalizeHex(hex) ?? palette.burgundy;
  return {
    r: parseInt(clean.slice(1, 3), 16),
    g: parseInt(clean.slice(3, 5), 16),
    b: parseInt(clean.slice(5, 7), 16),
  };
}

/**
 * Lightens (positive amount) or darkens (negative amount) a colour.
 * 0.2 mixes 20% of the way to white, -0.2 scales the colour down by 20%.
 */
export function shadeColor(hex: string, amount: number): string {
  const {r, g, b} = hexToRgb(hex);
  const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));

  if (amount >= 0) {
    return `rgb(${clamp(r + (255 - r) * amount)},${clamp(g + (255 - g) * amount)},${clamp(b + (255 - b) * amount)})`;
  }

  const keep = 1 + amount;
  return `rgb(${clamp(r * keep)},${clamp(g * keep)},${clamp(b * keep)})`;
}

/** Name of a house swatch, or "Custom" for any other colour. */
export function findSwatchName(hex: string): string {
  const clean = normalizeHex(hex);
  return SWATCHES.find((swatch) => swatch.hex.toUpperCase() === clean)?.name ?? 'Custom';
}
