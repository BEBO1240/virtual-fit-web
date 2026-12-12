import {canvasColors} from '../../data/palette';
import {getGarmentById} from '../../data/garments';
import {shadeColor} from '../../lib/color';
import type {GarmentLayer} from '../../state/appState';

/** Draws the shirt onto a w x h canvas. */
export function drawShirt(ctx: CanvasRenderingContext2D, w: number, h: number, layer: GarmentLayer): void {
  const garment = getGarmentById(layer.itemId);
  const scale = layer.size / 100;
  const shift = (layer.height / 100) * h * 0.45;

  const cx = w * 0.5;
  const neckY = h * 0.245 + shift;
  const shoulderY = h * 0.278 + shift;
  const hemY = h * 0.48 + shift * 0.85;
  const shoulderW = w * 0.31 * scale;
  const torsoW = w * 0.255 * scale;
  const sleeveEndY = h * 0.535 + shift * 0.85;

  ctx.save();
  ctx.shadowColor = canvasColors.shirtShadow;
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;

  const fabric = ctx.createLinearGradient(cx - shoulderW / 2, shoulderY, cx + shoulderW / 2, hemY);
  fabric.addColorStop(0, shadeColor(layer.color, 0.16));
  fabric.addColorStop(0.5, layer.color);
  fabric.addColorStop(1, shadeColor(layer.color, -0.15));

  // Body and sleeves as one shape
  ctx.fillStyle = fabric;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.055 * scale, neckY);
  ctx.lineTo(cx + w * 0.055 * scale, neckY);
  ctx.lineTo(cx + shoulderW / 2, shoulderY);
  ctx.lineTo(cx + shoulderW * 0.62, sleeveEndY);
  ctx.lineTo(cx + shoulderW * 0.48, sleeveEndY + h * 0.01);
  ctx.lineTo(cx + torsoW * 0.52, shoulderY + h * 0.09);
  ctx.lineTo(cx + torsoW * 0.49, hemY);
  ctx.quadraticCurveTo(cx, hemY + h * 0.015, cx - torsoW * 0.49, hemY);
  ctx.lineTo(cx - torsoW * 0.52, shoulderY + h * 0.09);
  ctx.lineTo(cx - shoulderW * 0.48, sleeveEndY + h * 0.01);
  ctx.lineTo(cx - shoulderW * 0.62, sleeveEndY);
  ctx.lineTo(cx - shoulderW / 2, shoulderY);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';

  if (garment.cut !== 'mandarin-tunic') {
    drawCollarPoints(ctx, w, h, scale, neckY, layer.color);
  } else {
    // Mandarin tunics get a flat stand collar instead
    ctx.fillStyle = shadeColor(layer.color, -0.1);
    ctx.fillRect(cx - w * 0.05 * scale, neckY - h * 0.012, w * 0.1 * scale, h * 0.018);
  }

  // Centre placket
  ctx.strokeStyle = shadeColor(layer.color, -0.18);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, neckY + h * 0.026);
  ctx.lineTo(cx, hemY - 6);
  ctx.stroke();

  // Mother-of-pearl buttons
  ctx.fillStyle = canvasColors.shirtButton;
  for (let i = 0; i < 5; i++) {
    const buttonY = neckY + h * 0.045 + i * h * 0.036;
    if (buttonY < hemY - 12) {
      ctx.beginPath();
      ctx.arc(cx, buttonY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

/** The two pointed collar flaps on a regular shirt. */
function drawCollarPoints(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scale: number,
  neckY: number,
  color: string,
): void {
  const cx = w * 0.5;

  ctx.fillStyle = shadeColor(color, 0.22);
  ctx.strokeStyle = shadeColor(color, -0.22);
  ctx.lineWidth = 1.2;

  ctx.beginPath();
  ctx.moveTo(cx - w * 0.055 * scale, neckY);
  ctx.lineTo(cx - w * 0.072 * scale, neckY + h * 0.048);
  ctx.lineTo(cx - w * 0.01 * scale, neckY + h * 0.025);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + w * 0.055 * scale, neckY);
  ctx.lineTo(cx + w * 0.072 * scale, neckY + h * 0.048);
  ctx.lineTo(cx + w * 0.01 * scale, neckY + h * 0.025);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}
