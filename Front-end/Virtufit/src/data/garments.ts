import {palette} from './palette';

export type GarmentCategory = 'jacket' | 'shirt' | 'trousers';

export interface Garment {
  id: string;
  name: string;
  fabric: string;
  category: GarmentCategory;
  categoryLabel: string;
  /** Which silhouette the canvas should draw. */
  cut: string;
  /** Default colour (hex). */
  color: string;
  /** Product photo, or an empty string to use the drawn thumbnail instead. */
  photo: string;
}

/** The order the layers are listed in the studio, with their labels. */
export const LAYER_ORDER: {key: GarmentCategory; label: string}[] = [
  {key: 'jacket', label: 'Jacket'},
  {key: 'shirt', label: 'Shirt'},
  {key: 'trousers', label: 'Trousers'},
];

export const SAMPLE_PORTRAIT_URL = '/src/assets/images/atelier_editorial_model_1795475613642.jpg';

export const GARMENTS: Garment[] = [
  {
    id: 'palais-blazer',
    name: 'Palais Double-Breasted Blazer',
    fabric: 'Brushed Virgin Wool',
    category: 'jacket',
    categoryLabel: 'Jacket',
    cut: 'double-breasted',
    color: palette.burgundy,
    photo: '/src/assets/images/garment_burgundy_blazer_1795475615358.jpg',
  },
  {
    id: 'riviera-coat',
    name: 'Riviera Tailored Overcoat',
    fabric: 'Cashmere & Wool Barathea',
    category: 'jacket',
    categoryLabel: 'Jacket',
    cut: 'single-breasted',
    color: palette.warmBeige,
    photo: '',
  },
  {
    id: 'atelier-boucle',
    name: 'Atelier Cropped Bouclé Jacket',
    fabric: 'Textured Silk Bouclé',
    category: 'jacket',
    categoryLabel: 'Jacket',
    cut: 'cropped-boucle',
    color: palette.ivory,
    photo: '',
  },
  {
    id: 'vendome-silk',
    name: 'Vendôme Mulberry Shirt',
    fabric: '100% Mulberry Silk',
    category: 'shirt',
    categoryLabel: 'Shirt',
    cut: 'silk-button',
    color: palette.ivory,
    photo: '/src/assets/images/garment_ivory_shirt_1795475615569.jpg',
  },
  {
    id: 'saint-honore-poplin',
    name: 'Saint-Honoré Poplin Shirt',
    fabric: 'Two-Fold Sea Island Cotton',
    category: 'shirt',
    categoryLabel: 'Shirt',
    cut: 'poplin-atelier',
    color: palette.softBlue,
    photo: '',
  },
  {
    id: 'mandarin-tunic',
    name: 'Atelier Mandarin Tunic',
    fabric: 'Crisp Belgian Linen',
    category: 'shirt',
    categoryLabel: 'Shirt',
    cut: 'mandarin-tunic',
    color: palette.warmBeige,
    photo: '',
  },
  {
    id: 'avenue-pleated',
    name: 'Avenue Double-Pleated Trouser',
    fabric: 'High-Twist Merino Wool',
    category: 'trousers',
    categoryLabel: 'Trousers',
    cut: 'double-pleated',
    color: palette.warmBeige,
    photo: '/src/assets/images/garment_pleated_trousers_1795475614592.jpg',
  },
  {
    id: 'savile-cigarette',
    name: 'Savile Cigarette Trouser',
    fabric: 'Fine Cavalry Twill',
    category: 'trousers',
    categoryLabel: 'Trousers',
    cut: 'cigarette',
    color: palette.softBlue,
    photo: '',
  },
  {
    id: 'studio-wide-leg',
    name: 'Studio Wide-Leg Trouser',
    fabric: 'Structured Wool Gabardine',
    category: 'trousers',
    categoryLabel: 'Trousers',
    cut: 'wide-leg',
    color: palette.burgundy,
    photo: '',
  },
];

/** Finds a garment by id. Falls back to the first one so the studio never breaks. */
export function getGarmentById(id: string): Garment {
  return GARMENTS.find((garment) => garment.id === id) ?? GARMENTS[0];
}
