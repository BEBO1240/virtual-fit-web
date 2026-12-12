import {COCOA, WHITE} from '../../data/palette';
import {byId, clearNote} from '../../lib/dom';
import {canReachServer, fetchWithTimeout} from '../../lib/http';
import {loadJson, removeItem} from '../../lib/storage';
import {appState, STORAGE_KEYS} from '../../state/appState';
import {showView} from '../navigation';
import {setPortraitFromSource} from './stage';
import {transferApiUrl} from '../../lib/transferApi';

/**
 * Sending a photo from a phone.
 *
 * The studio shows a QR code that opens this app on the phone with "#m-<sessionId>".
 * The phone resizes a photo and hands it back in up to three ways, and the studio
 * keeps watching for it:
 *   1. localStorage (works when both tabs are in the same browser)
 *   2. a BroadcastChannel (same idea, instant)
 *   3. the small relay API in server.ts (works across devices)
 */

const POLL_INTERVAL_MS = 1400;
const RELAY_TIMEOUT_MS = 3000;
export const BROADCAST_CHANNEL_NAME = 'virtufit_transfers';

/** The QR library is loaded from a CDN in index.html, so it may not be there (offline). */
interface QrCodeConstructor {
  new (element: HTMLElement, options: Record<string, unknown>): unknown;
  CorrectLevel: {M: unknown};
}
declare global {
  interface Window {
    QRCode?: QrCodeConstructor;
  }
}

function randomSessionId(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let id = 'vf';
  for (let i = 0; i < 8; i++) {
    id += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  return id;
}

function renderQrFallback(container: HTMLElement): void {
  container.innerHTML =
    `<div style="text-align:center; max-width: 160px; font-size: 0.78rem; color: ${COCOA};">` +
    '<strong>QR unavailable offline</strong><br/>Use "Open phone link" below to test mobile upload.' +
    '</div>';
}

function drawQrCode(container: HTMLElement, url: string, attempt = 0): void {
  container.innerHTML = '';

  if (typeof window.QRCode === 'function') {
    try {
      new window.QRCode(container, {
        text: url,
        width: 152,
        height: 152,
        colorDark: COCOA,
        colorLight: WHITE,
        correctLevel: window.QRCode.CorrectLevel.M,
      });
    } catch {
      renderQrFallback(container);
    }
  } else if (attempt < 8 && navigator.onLine) {
    // The library may still be downloading, so try again shortly
    container.innerHTML = '<span class="status-note">Generating QR…</span>';
    setTimeout(() => drawQrCode(container, url, attempt + 1), 250);
  } else {
    renderQrFallback(container);
  }
}

/** Starts a fresh QR session: new code, new link, and polling for the photo. */
export function initQrSession(): void {
  if (appState.qrPollTimer) clearInterval(appState.qrPollTimer);

  appState.qrSessionId = randomSessionId();
  const phoneUrl = `${window.location.href.split('#')[0]}#m-${appState.qrSessionId}`;

  byId<HTMLAnchorElement>('qr-mobile-link').href = phoneUrl;
  clearNote(byId('qr-error'));
  byId('qr-status').textContent = 'Waiting for photo from phone…';
  drawQrCode(byId('qr-container'), phoneUrl);

  appState.qrPollTimer = setInterval(() => checkForPhoto(appState.qrSessionId), POLL_INTERVAL_MS);
}

function handlePhotoArrived(sessionId: string, imageData: string): void {
  if (!imageData || sessionId !== appState.qrSessionId) return;

  if (appState.qrPollTimer) clearInterval(appState.qrPollTimer);
  appState.qrPollTimer = null;

  removeItem(STORAGE_KEYS.transferPrefix + sessionId);
  byId('qr-status').textContent = 'Photo received from phone.';
  setPortraitFromSource(imageData, 'Photo received from phone');

  if (appState.view !== 'studio') showView('studio');
}

async function checkForPhoto(sessionId: string): Promise<void> {
  if (!sessionId) return;

  // 1. Same browser: the phone page wrote the photo to localStorage
  const local = loadJson<{imageData?: string} | null>(STORAGE_KEYS.transferPrefix + sessionId, null);
  if (local?.imageData) {
    handlePhotoArrived(sessionId, local.imageData);
    return;
  }

  // 2. Another device: ask the relay API. Failures are fine, we just try again next tick.
  if (!canReachServer()) return;
  try {
    const response = await fetchWithTimeout(transferApiUrl(`api/transfers/${encodeURIComponent(sessionId)}`), {method: 'GET'}, RELAY_TIMEOUT_MS);
    if (!response.ok) return;
    const data = await response.json();
    if (data && data.pending === false && data.imageData) {
      handlePhotoArrived(sessionId, data.imageData);
    }
  } catch {
    // Offline or timed out
  }
}

/** Listens for photos sent from another tab in the same browser. */
export function setupPhoneTransfer(): void {
  byId('btn-refresh-qr').addEventListener('click', initQrSession);

  window.addEventListener('storage', (event) => {
    const isOurSession = appState.qrSessionId && event.key === STORAGE_KEYS.transferPrefix + appState.qrSessionId;
    if (!isOurSession || !event.newValue) return;
    try {
      const payload = JSON.parse(event.newValue);
      if (payload?.imageData) handlePhotoArrived(appState.qrSessionId, payload.imageData);
    } catch {
      // Ignore malformed data
    }
  });

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      appState.transferChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      appState.transferChannel.addEventListener('message', (event) => {
        if (event.data?.sessionId && event.data?.imageData) {
          handlePhotoArrived(event.data.sessionId, event.data.imageData);
        }
      });
    }
  } catch {
    // BroadcastChannel is a nice-to-have
  }
}
