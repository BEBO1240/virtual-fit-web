import {byId, clearNote, showNote} from '../../lib/dom';
import {canReachServer, fetchWithTimeout} from '../../lib/http';
import {saveText} from '../../lib/storage';
import {STORAGE_KEYS} from '../../state/appState';
import {BROADCAST_CHANNEL_NAME} from '../studio/phoneTransfer';
import {transferApiUrl} from '../../lib/transferApi';

/**
 * The phone side of the QR flow: the person opens "#m-<sessionId>", picks a photo,
 * and it is shrunk and sent back to the studio. See phoneTransfer.ts for the other half.
 */

const MAX_PHOTO_SIDE = 640;
const JPEG_QUALITY = 0.7;
const RELAY_TIMEOUT_MS = 6000;

/** Returns the session id if the page was opened from a QR code, otherwise null. */
export function getMobileSessionId(): string | null {
  return window.location.hash.match(/^#m-([a-zA-Z0-9_-]+)$/)?.[1] ?? null;
}

/** Reads an image file and returns it as a smaller JPEG data URL. */
function shrinkPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("We couldn't read that photo."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("That file isn't a supported image."));
      image.onload = () => {
        const ratio = Math.min(1, MAX_PHOTO_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
        canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Hands the photo to the studio: localStorage + BroadcastChannel first, then the relay API. */
async function sendPhotoToStudio(sessionId: string, photo: string): Promise<void> {
  const status = byId('mobile-status');
  const errorBox = byId('mobile-error');
  const payload = {sessionId, imageData: photo, createdAt: Date.now()};

  const savedLocally = saveText(STORAGE_KEYS.transferPrefix + sessionId, JSON.stringify(payload));
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channel.postMessage(payload);
      channel.close();
    }
  } catch {
    // Same-browser sharing is optional
  }

  if (!canReachServer()) {
    if (savedLocally) {
      status.textContent = 'Photo sent to your studio. You can return to your studio tab.';
    } else {
      showNote(errorBox, 'Local storage is unavailable in private mode. Please connect to the internet and try again.');
    }
    return;
  }

  status.textContent = 'Sending photo to your studio…';
  try {
    const response = await fetchWithTimeout(
      transferApiUrl(`api/transfers/${encodeURIComponent(sessionId)}`),
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({imageData: photo}),
      },
      RELAY_TIMEOUT_MS,
    );
    if (!response.ok) throw new Error('Transfer failed');
    status.textContent = 'Photo sent to your studio. You can return to your computer.';
  } catch {
    if (savedLocally) {
      status.textContent = 'Photo saved for this browser session. Return to your studio tab.';
    } else {
      showNote(errorBox, 'Could not send photo while offline or storage is full. Please try again.');
    }
  }
}

let wired = false;
let currentSessionId = '';

/** Turns the page into the phone upload screen. */
export function setupMobileUpload(sessionId: string): void {
  currentSessionId = sessionId;
  document.body.classList.add('mobile-mode');
  byId('mobile-session-text').textContent = `Session: ${sessionId}`;

  if (wired) return;
  wired = true;

  const input = byId<HTMLInputElement>('mobile-file-input');
  const status = byId('mobile-status');
  const errorBox = byId('mobile-error');

  input.addEventListener('change', async () => {
    clearNote(errorBox);
    const file = input.files?.[0];
    if (!file) return;

    status.textContent = `Preparing and resizing photo (max ${MAX_PHOTO_SIDE}px)…`;

    let photo: string;
    try {
      photo = await shrinkPhoto(file);
    } catch (error) {
      showNote(errorBox, (error as Error).message);
      return;
    }

    byId<HTMLImageElement>('mobile-preview-img').src = photo;
    byId('mobile-preview-box').classList.add('visible');
    await sendPhotoToStudio(currentSessionId, photo);
  });
}
