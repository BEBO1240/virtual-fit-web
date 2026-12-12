import {SAMPLE_PORTRAIT_URL} from '../../data/garments';
import {byId, clearNote, queryAll, showNote} from '../../lib/dom';
import {appState} from '../../state/appState';
import {initQrSession} from './phoneTransfer';
import {setPortraitFromSource} from './stage';

/** Upload / Phone QR tabs on the left of the studio. */
function setupSourceTabs(): void {
  const tabs = queryAll('[data-source-tab]');

  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      const source = tab.dataset.sourceTab;

      for (const other of tabs) {
        const isActive = other === tab;
        other.classList.toggle('active', isActive);
        other.setAttribute('aria-selected', String(isActive));
      }
      for (const pane of queryAll('.source-pane')) {
        pane.classList.toggle('active', pane.id === `pane-${source}`);
      }

      if (source === 'qr' && !appState.qrSessionId) initQrSession();
    });
  }
}

function setupFileUpload(): HTMLInputElement {
  const fileInput = byId<HTMLInputElement>('file-upload-input');
  const dropzone = byId('upload-dropzone');
  const errorBox = byId('upload-error');

  function loadFile(file: File | undefined): void {
    clearNote(errorBox);

    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showNote(errorBox, 'Please choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showNote(errorBox, 'Please choose an image that is 15 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPortraitFromSource(reader.result as string, 'Photo loaded into studio');
    reader.onerror = () => showNote(errorBox, 'Could not read that file. Please try another photo.');
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    loadFile(file);
    fileInput.value = '';
  });

  dropzone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropzone.classList.remove('dragover');
    const file = event.dataTransfer?.files?.[0];
    if (file) loadFile(file);
  });

  return fileInput;
}

export function setupPhotoSources(): void {
  setupSourceTabs();
  const fileInput = setupFileUpload();

  const loadSample = () => setPortraitFromSource(SAMPLE_PORTRAIT_URL, 'Sample photo loaded');
  byId('btn-load-sample').addEventListener('click', loadSample);
  byId('btn-empty-sample').addEventListener('click', loadSample);

  // "Upload a photo" on the empty stage: switch to the Upload tab and open the file picker
  byId('btn-empty-upload').addEventListener('click', () => {
    document.querySelector<HTMLElement>('[data-source-tab="upload"]')!.click();
    fileInput.click();
  });
}
