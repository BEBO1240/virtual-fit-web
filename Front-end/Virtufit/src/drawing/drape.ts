import {canvasColors} from '../data/palette';
import type {Outfit, PortraitSource} from '../state/appState';
import {drawJacket} from './garments/jacket';
import {drawShirt} from './garments/shirt';
import {drawTrousers} from './garments/trousers';
import {drawCoverImage, drawFallbackPortrait} from './portrait';

/** Faint horizontal lines over the finished look so flat colour reads as woven fabric. */
function drawFabricGrain(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = canvasColors.fabricGrain;
  ctx.lineWidth = 1;
  for (let y = 0; y < h; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Paints the photo twice: untouched onto `originalCanvas`, and with the outfit
 * layered on top onto `drapeCanvas`. Trousers go first, then shirt, then jacket.
 */
export function renderDrape(
  originalCanvas: HTMLCanvasElement,
  drapeCanvas: HTMLCanvasElement,
  photo: PortraitSource | null,
  outfit: Outfit,
): void {
  const w = originalCanvas.width;
  const h = originalCanvas.height;
  const originalCtx = originalCanvas.getContext('2d');
  const drapeCtx = drapeCanvas.getContext('2d');
  if (!originalCtx || !drapeCtx) return;

  originalCtx.clearRect(0, 0, w, h);
  drapeCtx.clearRect(0, 0, w, h);

  if (photo) {
    drawCoverImage(originalCtx, photo, w, h);
    drawCoverImage(drapeCtx, photo, w, h);
  } else {
    drawFallbackPortrait(originalCtx, w, h);
    drawFallbackPortrait(drapeCtx, w, h);
  }

  if (outfit.trousers.enabled) drawTrousers(drapeCtx, w, h, outfit.trousers);
  if (outfit.shirt.enabled) drawShirt(drapeCtx, w, h, outfit.shirt);
  if (outfit.jacket.enabled) drawJacket(drapeCtx, w, h, outfit.jacket);

  drawFabricGrain(drapeCtx, w, h, 0.06);
}
