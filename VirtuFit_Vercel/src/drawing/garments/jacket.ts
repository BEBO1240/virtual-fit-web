import {canvasColors} from '../../data/palette';
import {getGarmentById} from '../../data/garments';
import {shadeColor} from '../../lib/color';
import type {GarmentLayer} from '../../state/appState';

/** Draws the jacket (blazer, overcoat or cropped bouclé) onto a w x h canvas. */
export function drawJacket(ctx: CanvasRenderingContext2D, w: number, h: number, layer: GarmentLayer): void {
  const garment = getGarmentById(layer.itemId);
  const scale = layer.size / 100;
  const shift = (layer.height / 100) * h * 0.45;

  const isCoat = garment.cut === 'single-breasted';
  const isCropped = garment.cut === 'cropped-boucle';

  const cx = w * 0.5;
  const neckY = h * 0.242 + shift;
  const shoulderY = h * 0.272 + shift;
  const hemY = (isCoat ? h * 0.65 : isCropped ? h * 0.48 : h * 0.57) + shift * 0.85;
  const shoulderW = w * 0.345 * scale;
  const waistW = w * 0.275 * scale;
  const hemW = w * (isCoat ? 0.31 : 0.29) * scale;
  const sleeveEndY = (isCropped ? h * 0.51 : h * 0.555) + shift * 0.85;

  // Where the open front of the jacket ends, low enough to show the shirt underneath
  const frontOpeningY = neckY + h * 0.135;

  ctx.save();
  ctx.shadowColor = canvasColors.jacketShadow;
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;

  const fabric = ctx.createLinearGradient(cx - shoulderW / 2, shoulderY, cx + shoulderW / 2, hemY);
  fabric.addColorStop(0, shadeColor(layer.color, 0.14));
  fabric.addColorStop(0.55, layer.color);
  fabric.addColorStop(1, shadeColor(layer.color, -0.22));

  ctx.fillStyle = fabric;

  // Left panel and sleeve
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.056 * scale, neckY);
  ctx.lineTo(cx - shoulderW / 2, shoulderY);
  ctx.lineTo(cx - shoulderW * 0.65, sleeveEndY);
  ctx.lineTo(cx - shoulderW * 0.5, sleeveEndY + h * 0.008);
  ctx.lineTo(cx - waistW * 0.54, shoulderY + h * 0.12);
  ctx.lineTo(cx - hemW * 0.5, hemY);
  ctx.lineTo(cx - w * 0.015 * scale, hemY);
  ctx.lineTo(cx - w * 0.015 * scale, frontOpeningY);
  ctx.closePath();
  ctx.fill();

  // Right panel and sleeve
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.056 * scale, neckY);
  ctx.lineTo(cx + shoulderW / 2, shoulderY);
  ctx.lineTo(cx + shoulderW * 0.65, sleeveEndY);
  ctx.lineTo(cx + shoulderW * 0.5, sleeveEndY + h * 0.008);
  ctx.lineTo(cx + waistW * 0.54, shoulderY + h * 0.12);
  ctx.lineTo(cx + hemW * 0.5, hemY);
  ctx.lineTo(cx + w * 0.015 * scale, hemY);
  ctx.lineTo(cx + w * 0.015 * scale, frontOpeningY);
  ctx.closePath();
  ctx.fill();

  // Overlap strip down the middle (the cropped jacket hangs open)
  if (garment.cut !== 'cropped-boucle') {
    ctx.beginPath();
    ctx.rect(cx - w * 0.025 * scale, frontOpeningY, w * 0.05 * scale, hemY - frontOpeningY);
    ctx.fill();
  }

  ctx.shadowColor = 'transparent';

  if (!isCropped) {
    drawLapels(ctx, w, h, scale, neckY, frontOpeningY, layer.color);
  } else {
    // Braided trim along the open edge
    ctx.strokeStyle = shadeColor(layer.color, -0.28);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.015 * scale, hemY);
    ctx.lineTo(cx - w * 0.015 * scale, frontOpeningY);
    ctx.lineTo(cx - w * 0.056 * scale, neckY);
    ctx.moveTo(cx + w * 0.015 * scale, hemY);
    ctx.lineTo(cx + w * 0.015 * scale, frontOpeningY);
    ctx.lineTo(cx + w * 0.056 * scale, neckY);
    ctx.stroke();
  }

  // Pocket flaps
  const pocketY = hemY - h * 0.095;
  ctx.fillStyle = shadeColor(layer.color, -0.2);
  ctx.fillRect(cx - waistW * 0.44, pocketY, waistW * 0.22, h * 0.014);
  ctx.fillRect(cx + waistW * 0.22, pocketY, waistW * 0.22, h * 0.014);

  drawButtons(ctx, w, h, scale, frontOpeningY, garment.cut === 'double-breasted');

  ctx.restore();
}

/** Darker lapels folding down either side of the chest. */
function drawLapels(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scale: number,
  neckY: number,
  frontOpeningY: number,
  color: string,
): void {
  const cx = w * 0.5;

  ctx.fillStyle = shadeColor(color, -0.16);
  ctx.strokeStyle = shadeColor(color, 0.22);
  ctx.lineWidth = 1.2;

  // Left lapel
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.056 * scale, neckY);
  ctx.lineTo(cx - w * 0.098 * scale, neckY + h * 0.065);
  ctx.lineTo(cx - w * 0.015 * scale, frontOpeningY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right lapel
  ctx.beginPath();
  ctx.moveTo(cx + w * 0.056 * scale, neckY);
  ctx.lineTo(cx + w * 0.098 * scale, neckY + h * 0.065);
  ctx.lineTo(cx + w * 0.015 * scale, frontOpeningY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** Horn buttons: two columns for a double-breasted blazer, one column otherwise. */
function drawButtons(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scale: number,
  frontOpeningY: number,
  isDoubleBreasted: boolean,
): void {
  const cx = w * 0.5;

  ctx.fillStyle = canvasColors.jacketButton;
  ctx.strokeStyle = canvasColors.jacketButtonRim;
  ctx.lineWidth = 1;

  if (isDoubleBreasted) {
    const rows = [frontOpeningY + h * 0.025, frontOpeningY + h * 0.085];
    for (const rowY of rows) {
      for (const columnOffset of [-0.045, 0.045]) {
        ctx.beginPath();
        ctx.arc(cx + w * columnOffset * scale, rowY, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
  } else {
    for (const rowY of [frontOpeningY + h * 0.025, frontOpeningY + h * 0.08]) {
      ctx.beginPath();
      ctx.arc(cx, rowY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}
