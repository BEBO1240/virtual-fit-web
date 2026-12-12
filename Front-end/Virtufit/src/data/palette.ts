/**
 * Colour palette used by the canvas drawing and the swatch buttons.
 * The CSS equivalents live in styles/palette.css, so change both together.
 */

export interface Swatch {
  name: string;
  hex: string;
}

/** The four house colours. */
export const palette = {
  burgundy: '#790D16',
  warmBeige: '#E5D3AF',
  ivory: '#F5EFE1',
  softBlue: '#AEC4D4',
} as const;

/** Swatches shown in the studio, in display order. */
export const SWATCHES: Swatch[] = [
  { name: 'Burgundy', hex: palette.burgundy },
  { name: 'Warm Beige', hex: palette.warmBeige },
  { name: 'Ivory', hex: palette.ivory },
  { name: 'Soft Blue', hex: palette.softBlue },
];

/** Same dark brown as --cocoa in palette.css. */
export const COCOA = '#2A1B17';
export const WHITE = '#FFFFFF';

/** Colours used when drawing the portrait backdrop, buttons and shadows on the canvas. */
export const canvasColors = {
  backdropTop: '#EFE4CF',
  backdropBottom: '#DFCFB2',
  windowGlow: 'rgba(255,250,240,0.65)',
  windowGlowFade: 'rgba(255,250,240,0)',
  head: '#D7C5AA',
  neck: '#C9B395',

  trouserShadow: 'rgba(20, 12, 10, 0.22)',
  shirtShadow: 'rgba(20, 12, 10, 0.18)',
  jacketShadow: 'rgba(18, 10, 8, 0.30)',

  trouserButton: '#3B2B23',
  shirtButton: 'rgba(255, 250, 244, 0.9)',
  jacketButton: '#2B1F1B',
  jacketButtonRim: 'rgba(255,255,255,0.22)',

  fabricGrain: 'rgba(255,255,255,0.18)',
} as const;
