import {canvasColors} from '../data/palette';
import type {PortraitSource} from '../state/appState';

/** Draws a photo so it fills the whole canvas, cropping the edges like CSS "object-fit: cover". */
export function drawCoverImage(ctx: CanvasRenderingContext2D, image: PortraitSource, w: number, h: number): void {
  const imageW = (image as HTMLImageElement).naturalWidth || image.width;
  const imageH = (image as HTMLImageElement).naturalHeight || image.height;
  if (!imageW || !imageH) return;

  const scale = Math.max(w / imageW, h / imageH);
  const drawW = imageW * scale;
  const drawH = imageH * scale;
  ctx.drawImage(image, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
}

/** A plain studio backdrop with a head and neck, used when no sample photo can be loaded. */
export function drawFallbackPortrait(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const backdrop = ctx.createLinearGradient(0, 0, 0, h);
  backdrop.addColorStop(0, canvasColors.backdropTop);
  backdrop.addColorStop(1, canvasColors.backdropBottom);
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, w, h);

  // Soft light from a studio window
  const glow = ctx.createRadialGradient(w * 0.25, h * 0.25, 20, w * 0.35, h * 0.35, w * 0.8);
  glow.addColorStop(0, canvasColors.windowGlow);
  glow.addColorStop(1, canvasColors.windowGlowFade);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Head
  ctx.fillStyle = canvasColors.head;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.16, w * 0.07, h * 0.065, 0, 0, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.fillStyle = canvasColors.neck;
  ctx.fillRect(w * 0.465, h * 0.215, w * 0.07, h * 0.055);
}
