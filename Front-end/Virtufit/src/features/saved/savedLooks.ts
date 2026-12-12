import {LAYER_ORDER, SAMPLE_PORTRAIT_URL, getGarmentById} from '../../data/garments';
import {byId, createEl} from '../../lib/dom';
import {saveJson} from '../../lib/storage';
import {showToast} from '../../lib/toast';
import {appState, STORAGE_KEYS, type SavedLook} from '../../state/appState';
import {onViewChange, showView} from '../navigation';
import {renderLayerList, syncInspector} from '../studio/layerPanel';
import {setPortraitFromSource} from '../studio/stage';

/** Saves what is on the stage as a JPEG, together with the outfit settings. */
function saveCurrentLook(): void {
  if (!appState.portrait) {
    showToast('Add a photo in the studio before saving a look.');
    return;
  }

  const drapeCanvas = byId<HTMLCanvasElement>('stage-drape-canvas');

  const garmentNames = LAYER_ORDER.filter(({key}) => appState.outfit[key].enabled).map(({key}) => getGarmentById(appState.outfit[key].itemId).name);

  const look: SavedLook = {
    id: `look_${Date.now()}`,
    imageData: drapeCanvas.toDataURL('image/jpeg', 0.86),
    summary: garmentNames.length ? garmentNames.join(' · ') : 'Original photo',
    createdAt: new Date().toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}),
    layers: structuredClone(appState.outfit),
  };

  appState.savedLooks.unshift(look);
  if (!saveJson(STORAGE_KEYS.savedLooks, appState.savedLooks)) {
    appState.savedLooks.shift();
    showToast('Browser storage is full. Delete an older saved look to free space.');
    return;
  }
  showToast('Look saved to Saved looks');
}

function openLookInStudio(look: SavedLook): void {
  if (look.layers) appState.outfit = structuredClone(look.layers);
  if (!appState.portrait) setPortraitFromSource(SAMPLE_PORTRAIT_URL);

  renderLayerList();
  syncInspector();
  showView('studio');
}

function deleteLook(look: SavedLook): void {
  appState.savedLooks = appState.savedLooks.filter((saved) => saved.id !== look.id);
  saveJson(STORAGE_KEYS.savedLooks, appState.savedLooks);
  renderSavedLooks();
  showToast('Saved look deleted');
}

function createLookCard(look: SavedLook): HTMLElement {
  const card = createEl('article', 'card garment-card');

  const media = createEl('div', 'garment-media');
  const image = createEl('img');
  image.src = look.imageData;
  image.alt = look.summary;
  media.appendChild(image);

  const body = createEl('div', 'garment-body');
  const date = createEl('div', 'garment-meta tabular', look.createdAt);
  const title = createEl('h3', 'garment-title', look.summary);
  title.style.fontSize = '1.05rem';

  const actions = createEl('div', 'saved-actions');
  const openButton = createEl('button', 'btn btn-secondary btn-sm', 'Open in studio');
  openButton.type = 'button';
  openButton.addEventListener('click', () => openLookInStudio(look));

  const deleteButton = createEl('button', 'btn btn-ghost btn-sm', 'Delete');
  deleteButton.type = 'button';
  deleteButton.addEventListener('click', () => deleteLook(look));

  actions.append(openButton, deleteButton);
  body.append(date, title, actions);
  card.append(media, body);
  return card;
}

export function renderSavedLooks(): void {
  const grid = byId('saved-grid');
  const emptyState = byId('saved-empty');
  grid.innerHTML = '';

  if (!appState.savedLooks.length) {
    emptyState.style.display = 'flex';
    return;
  }
  emptyState.style.display = 'none';

  for (const look of appState.savedLooks) {
    grid.appendChild(createLookCard(look));
  }
}

export function setupSavedLooks(): void {
  byId('btn-save-look').addEventListener('click', saveCurrentLook);

  onViewChange((view) => {
    if (view === 'saved') renderSavedLooks();
  });

  renderSavedLooks();
}
