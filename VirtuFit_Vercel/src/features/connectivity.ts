import {byId} from '../lib/dom';

/** Shows the "you are offline" banner whenever the browser loses its connection. */
export function setupOfflineBanner(): void {
  const banner = byId('offline-banner');
  const sync = () => banner.classList.toggle('visible', !navigator.onLine);

  window.addEventListener('online', sync);
  window.addEventListener('offline', sync);
  sync();
}
