import {palette} from '../data/palette';
import type {GarmentCategory} from '../data/garments';
import {loadJson} from '../lib/storage';

export type ViewName = 'home' | 'studio' | 'inventory' | 'saved' | 'auth';
export type AuthMode = 'signin' | 'signup';

/** One piece of clothing on the stage: which garment, its colour and how it is fitted. */
export interface GarmentLayer {
  enabled: boolean;
  itemId: string;
  color: string;
  /** Percentage, 80 to 125. */
  size: number;
  /** Percentage, -15 to 15. */
  height: number;
}

export type Outfit = Record<GarmentCategory, GarmentLayer>;

export interface SavedLook {
  id: string;
  imageData: string;
  summary: string;
  createdAt: string;
  layers: Outfit;
}

export interface User {
  name: string;
  email: string;
}

/** Anything the canvas can draw as the person's photo. */
export type PortraitSource = HTMLImageElement | HTMLCanvasElement;

export const STORAGE_KEYS = {
  user: 'virtufit_user',
  savedLooks: 'virtufit_saved_looks',
  transferPrefix: 'transfers/',
} as const;

export interface AppState {
  view: ViewName;
  authMode: AuthMode;
  user: User | null;

  portrait: PortraitSource | null;
  /** Percentage (0-100) of the stage showing the original photo. */
  comparePct: number;

  homePreviewWithBlazer: boolean;
  homePortrait: HTMLImageElement | null;

  activeLayer: GarmentCategory;
  inventoryFilter: GarmentCategory | 'all';
  outfit: Outfit;
  savedLooks: SavedLook[];

  qrSessionId: string;
  qrPollTimer: ReturnType<typeof setInterval> | null;
  transferChannel: BroadcastChannel | null;
}

/** The outfit the studio starts with. */
export function createDefaultOutfit(): Outfit {
  return {
    jacket: {enabled: true, itemId: 'palais-blazer', color: palette.burgundy, size: 100, height: 0},
    shirt: {enabled: true, itemId: 'vendome-silk', color: palette.ivory, size: 100, height: 0},
    trousers: {enabled: true, itemId: 'avenue-pleated', color: palette.warmBeige, size: 100, height: 0},
  };
}

export const appState: AppState = {
  view: 'home',
  authMode: 'signin',
  user: loadJson<User | null>(STORAGE_KEYS.user, null),

  portrait: null,
  comparePct: 50,

  homePreviewWithBlazer: true,
  homePortrait: null,

  activeLayer: 'jacket',
  inventoryFilter: 'all',
  outfit: createDefaultOutfit(),
  savedLooks: loadJson<SavedLook[]>(STORAGE_KEYS.savedLooks, []),

  qrSessionId: '',
  qrPollTimer: null,
  transferChannel: null,
};
