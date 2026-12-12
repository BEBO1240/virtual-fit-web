import {byId} from '../../lib/dom';
import {updateComparePosition} from './stage';

/** The before/after slider under the stage, and the draggable handle on the stage itself. */
export function setupCompareSlider(): void {
  const slider = byId<HTMLInputElement>('compare-slider');
  slider.addEventListener('input', () => updateComparePosition(Number(slider.value)));

  const stage = byId('stage-viewport');
  const handle = byId('compare-handle');
  let isDragging = false;

  const moveTo = (clientX: number) => {
    const bounds = stage.getBoundingClientRect();
    if (!bounds.width) return;
    updateComparePosition(((clientX - bounds.left) / bounds.width) * 100);
  };

  handle.addEventListener('pointerdown', (event) => {
    isDragging = true;
    handle.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  });
  window.addEventListener('pointermove', (event) => {
    if (isDragging) moveTo(event.clientX);
  });
  window.addEventListener('pointerup', () => {
    isDragging = false;
  });
}
