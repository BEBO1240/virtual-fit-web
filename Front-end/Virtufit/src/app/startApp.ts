import {setupAuth} from '../features/auth/auth';
import {setupOfflineBanner} from '../features/connectivity';
import {setupHomePreview} from '../features/home/homePreview';
import {setupInventory} from '../features/inventory/inventory';
import {getMobileSessionId, setupMobileUpload} from '../features/mobile-upload/mobileUpload';
import {setupNavigation} from '../features/navigation';
import {setupSavedLooks} from '../features/saved/savedLooks';
import {setupStudio} from '../features/studio';
import {setupTryOn} from '../features/try-on';
import {setupSupportModal} from '../features/support/supportModal';

let started = false;

/** Switches to the phone upload screen when the page was opened from a QR code. */
function openMobileUploadIfRequested(): boolean {
  const sessionId = getMobileSessionId();
  if (!sessionId) return false;
  setupMobileUpload(sessionId);
  return true;
}

/** Connects the rendered markup to the studio code. Call once, after the first render. */
export function startApp(): void {
  if (started) return;
  started = true;

  window.addEventListener('hashchange', openMobileUploadIfRequested);
  if (openMobileUploadIfRequested()) return;

  setupOfflineBanner();
  setupNavigation();
  setupHomePreview();
  setupStudio();
  setupTryOn();
  setupInventory();
  setupSavedLooks();
  setupAuth();
  setupSupportModal();
}
