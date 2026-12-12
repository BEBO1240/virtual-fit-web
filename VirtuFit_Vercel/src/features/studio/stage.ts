import {SAMPLE_PORTRAIT_URL} from '../../data/garments';
import {renderDrape} from '../../drawing/drape';
import {drawFallbackPortrait} from '../../drawing/portrait';
import {byId} from '../../lib/dom';
import {showToast} from '../../lib/toast';
import {appState} from '../../state/appState';

const STAGE_WIDTH = 720;
const STAGE_HEIGHT = 960;

/** Moves the before/after divider. `percent` is how much of the stage shows the original photo. */
export function updateComparePosition(percent: number): void {
  appState.comparePct = Math.max(0, Math.min(100, Number(percent)));
  const position = appState.comparePct;

  byId('drape-clip-layer').style.clipPath = `inset(0 0 0 ${position}%)`;
  byId('compare-divider').style.left = `${position}%`;

  const slider = byId<HTMLInputElement>('compare-slider');
  if (Number(slider.value) !== position) slider.value = String(position);
}

/** Redraws the studio stage and enables or disables its controls to match. */
export function renderStudioStage(): void {
  const originalCanvas = byId<HTMLCanvasElement>('stage-original-canvas');
  const drapeCanvas = byId<HTMLCanvasElement>('stage-drape-canvas');
  const hasPhoto = Boolean(appState.portrait);

  byId('stage-empty').classList.toggle('hidden', hasPhoto);
  byId('badge-original').style.display = hasPhoto ? 'inline-block' : 'none';
  byId('badge-drape').style.display = hasPhoto ? 'inline-block' : 'none';
  byId('compare-divider').style.display = hasPhoto ? 'block' : 'none';
  byId<HTMLInputElement>('compare-slider').disabled = !hasPhoto;
  byId<HTMLButtonElement>('btn-save-look').disabled = !hasPhoto;
  byId<HTMLButtonElement>('btn-remove-photo').disabled = !hasPhoto;

  if (hasPhoto) {
    renderDrape(originalCanvas, drapeCanvas, appState.portrait, appState.outfit);
  } else {
    originalCanvas.getContext('2d')?.clearRect(0, 0, originalCanvas.width, originalCanvas.height);
    drapeCanvas.getContext('2d')?.clearRect(0, 0, drapeCanvas.width, drapeCanvas.height);
  }

  updateComparePosition(appState.comparePct);
}

/**
 * Loads a photo (URL or data URL) onto the stage.
 * Shows `toastMessage` once it is ready, if one is given.
 */
export function setPortraitFromSource(src: string, toastMessage?: string): void {
  const skeleton = byId('stage-skeleton');
  skeleton.classList.add('visible');

  const image = new Image();

  image.onload = () => {
    appState.portrait = image;
    skeleton.classList.remove('visible');
    renderStudioStage();
    if (toastMessage) showToast(toastMessage);
  };

  image.onerror = () => {
    skeleton.classList.remove('visible');

    if (src === SAMPLE_PORTRAIT_URL) {
      // The sample photo is missing (for example, offline): draw a simple stand-in
      const fallback = document.createElement('canvas');
      fallback.width = STAGE_WIDTH;
      fallback.height = STAGE_HEIGHT;
      drawFallbackPortrait(fallback.getContext('2d')!, STAGE_WIDTH, STAGE_HEIGHT);
      appState.portrait = fallback;
      renderStudioStage();
      if (toastMessage) showToast(toastMessage);
    } else {
      showToast("We couldn't read that image. Please try another JPEG or PNG.");
    }
  };

  image.src = src;
}

export function removePortrait(): void {
  appState.portrait = null;
  renderStudioStage();
  showToast('Photo removed from stage');
}
