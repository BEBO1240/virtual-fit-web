import {byId} from './dom';

const TOAST_DURATION_MS = 3600;

/** Pops up a short message in the corner and removes it again after a moment. */
export function showToast(message: string): void {
  const region = byId('toast-region');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  region.appendChild(toast);
  setTimeout(() => toast.remove(), TOAST_DURATION_MS);
}
