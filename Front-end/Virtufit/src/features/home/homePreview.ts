import {palette} from '../../data/palette';
import {SAMPLE_PORTRAIT_URL} from '../../data/garments';
import {renderDrape} from '../../drawing/drape';
import {byId} from '../../lib/dom';
import {appState, type Outfit} from '../../state/appState';

/** Draws the preview card on the home page: sample portrait, optionally wearing the burgundy blazer. */
function renderHomePreview(): void {
  const canvas = byId<HTMLCanvasElement>('home-preview-canvas');

  // renderDrape always paints an untouched copy too, which we do not need here
  const scratch = document.createElement('canvas');
  scratch.width = canvas.width;
  scratch.height = canvas.height;

  const outfit: Outfit = {
    jacket: {enabled: appState.homePreviewWithBlazer, itemId: 'palais-blazer', color: palette.burgundy, size: 100, height: 0},
    shirt: {enabled: false, itemId: 'vendome-silk', color: palette.ivory, size: 100, height: 0},
    trousers: {enabled: false, itemId: 'avenue-pleated', color: palette.warmBeige, size: 100, height: 0},
  };

  renderDrape(scratch, canvas, appState.homePortrait, outfit);
}

export function setupHomePreview(): void {
  byId('home-toggle-drape').addEventListener('click', () => {
    appState.homePreviewWithBlazer = !appState.homePreviewWithBlazer;
    renderHomePreview();
  });

  const portrait = new Image();
  portrait.onload = () => {
    appState.homePortrait = portrait;
    renderHomePreview();
  };
  portrait.onerror = () => {
    // Fall back to the drawn backdrop if the photo is missing
    appState.homePortrait = null;
    renderHomePreview();
  };
  portrait.src = SAMPLE_PORTRAIT_URL;
}
