import {canvasColors} from '../../data/palette';
import {getGarmentById} from '../../data/garments';
import {shadeColor} from '../../lib/color';
import type {GarmentLayer} from '../../state/appState';

/** Draws the trousers onto a w x h canvas. */
export function drawTrousers(ctx: CanvasRenderingContext2D, w: number, h: number, layer: GarmentLayer): void {
  const garment = getGarmentById(layer.itemId);
  const scale = layer.size / 100;
  const shift = (layer.height / 100) * h * 0.45;

  const cx = w * 0.5;
  const waistY = h * 0.44 + shift;
  const hemY = h * 0.9 + shift * 0.65;
  const waistW = w * 0.25 * scale;
  const hipW = w * 0.305 * scale;

  let legW = w * 0.125 * scale;
  if (garment.cut === 'wide-leg') legW = w * 0.142 * scale;
  if (garment.cut === 'cigarette') legW = w * 0.105 * scale;

  ctx.save();

  // Soft shadow under the fabric
  ctx.shadowColor = canvasColors.trouserShadow;
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  const fabric = ctx.createLinearGradient(cx - hipW / 2, waistY, cx + hipW / 2, hemY);
  fabric.addColorStop(0, shadeColor(layer.color, 0.08));
  fabric.addColorStop(0.45, layer.color);
  fabric.addColorStop(1, shadeColor(layer.color, -0.22));

  // Waist and both legs as one shape
  ctx.fillStyle = fabric;
  ctx.beginPath();
  ctx.moveTo(cx - waistW / 2, waistY);
  ctx.lineTo(cx + waistW / 2, waistY);
  ctx.quadraticCurveTo(cx + hipW / 2, waistY + h * 0.09, cx + hipW * 0.48, waistY + h * 0.14);
  ctx.lineTo(cx + w * 0.02 * scale + legW, hemY);
  ctx.lineTo(cx + w * 0.018 * scale, hemY);
  ctx.lineTo(cx, waistY + h * 0.15);
  ctx.lineTo(cx - w * 0.018 * scale, hemY);
  ctx.lineTo(cx - w * 0.02 * scale - legW, hemY);
  ctx.lineTo(cx - hipW * 0.48, waistY + h * 0.14);
  ctx.quadraticCurveTo(cx - hipW / 2, waistY + h * 0.09, cx - waistW / 2, waistY);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';

  // Waistband
  ctx.fillStyle = shadeColor(layer.color, -0.14);
  ctx.fillRect(cx - waistW / 2, waistY, waistW, h * 0.028);

  // Centre creases down each leg
  ctx.strokeStyle = shadeColor(layer.color, 0.24);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - waistW * 0.24, waistY + h * 0.04);
  ctx.lineTo(cx - w * 0.02 * scale - legW * 0.5, hemY - 6);
  ctx.moveTo(cx + waistW * 0.24, waistY + h * 0.04);
  ctx.lineTo(cx + w * 0.02 * scale + legW * 0.5, hemY - 6);
  ctx.stroke();

  // Pleats
  if (garment.cut === 'double-pleated') {
    ctx.strokeStyle = shadeColor(layer.color, -0.28);
    ctx.lineWidth = 1.4;
    for (const offset of [-0.31, -0.2, 0.2, 0.31]) {
      ctx.beginPath();
      ctx.moveTo(cx + waistW * offset, waistY + h * 0.03);
      ctx.lineTo(cx + waistW * offset * 1.05, waistY + h * 0.085);
      ctx.stroke();
    }
  }

  // Horn button on the waistband
  ctx.fillStyle = canvasColors.trouserButton;
  ctx.beginPath();
  ctx.arc(cx + waistW * 0.05, waistY + h * 0.014, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
