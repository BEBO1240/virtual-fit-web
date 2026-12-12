import {palette, SWATCHES} from '../../data/palette';
import {GARMENTS, LAYER_ORDER, getGarmentById} from '../../data/garments';
import {findSwatchName, normalizeHex} from '../../lib/color';
import {byId, createEl, queryAll} from '../../lib/dom';
import {appState} from '../../state/appState';
import {renderStudioStage} from './stage';

/** Rebuilds the list of Jacket / Shirt / Trousers rows on the right of the studio. */
export function renderLayerList(): void {
  const list = byId('layer-list');
  list.innerHTML = '';

  for (const {key, label} of LAYER_ORDER) {
    const layer = appState.outfit[key];
    const garment = getGarmentById(layer.itemId);
    const isSelected = appState.activeLayer === key;

    const row = createEl('div', `layer-row${isSelected ? ' selected' : ''}`);

    // Select button: colour dot + name
    const selectButton = createEl('button', 'layer-select-btn');
    selectButton.type = 'button';
    selectButton.setAttribute('aria-pressed', String(isSelected));

    const dot = createEl('span', 'layer-dot');
    dot.style.backgroundColor = layer.color;

    const info = createEl('span', 'layer-info');
    info.append(createEl('span', 'layer-name', label), createEl('span', 'layer-sub', layer.enabled ? garment.name : 'Hidden'));

    selectButton.append(dot, info);
    selectButton.addEventListener('click', () => {
      appState.activeLayer = key;
      renderLayerList();
      syncInspector();
    });

    // On/off switch
    const switchLabel = createEl('label', 'switch');
    const checkbox = createEl('input');
    checkbox.type = 'checkbox';
    checkbox.checked = layer.enabled;
    checkbox.setAttribute('aria-label', `Toggle ${label} layer`);
    checkbox.addEventListener('change', () => {
      layer.enabled = checkbox.checked;
      renderLayerList();
      renderStudioStage();
    });
    switchLabel.append(checkbox, createEl('span', 'switch-track'));

    row.append(selectButton, switchLabel);
    list.appendChild(row);
  }
}

/** Highlights the swatch button that matches `hex`, if any. */
function markActiveSwatch(hex: string): void {
  for (const button of queryAll('.swatch-btn')) {
    button.classList.toggle('active', button.dataset.hex?.toUpperCase() === hex);
  }
}

function showColorName(hex: string): void {
  byId('active-swatch-name').textContent = `${findSwatchName(hex)} · ${hex}`;
}

/** Updates the cut menu, colour inputs and sliders to show the selected layer. */
export function syncInspector(): void {
  const key = appState.activeLayer;
  const layer = appState.outfit[key];

  byId('cut-select-label').textContent = {
    jacket: 'Jacket silhouette',
    shirt: 'Shirt silhouette',
    trousers: 'Trousers silhouette',
  }[key];

  const cutSelect = byId<HTMLSelectElement>('cut-select');
  cutSelect.innerHTML = '';
  for (const garment of GARMENTS.filter((item) => item.category === key)) {
    const option = createEl('option', undefined, `${garment.name} (${garment.fabric})`);
    option.value = garment.id;
    option.selected = garment.id === layer.itemId;
    cutSelect.appendChild(option);
  }

  const hex = normalizeHex(layer.color) ?? palette.burgundy;
  byId<HTMLInputElement>('hex-input').value = hex;
  byId<HTMLInputElement>('color-picker').value = hex;
  showColorName(hex);

  byId<HTMLInputElement>('size-slider').value = String(layer.size);
  byId('size-readout').textContent = `${layer.size}%`;
  byId<HTMLInputElement>('height-slider').value = String(layer.height);
  byId('height-readout').textContent = formatHeight(layer.height);

  markActiveSwatch(hex);
}

function formatHeight(height: number): string {
  return `${height > 0 ? '+' : ''}${height}%`;
}

function buildSwatchGrid(): void {
  const grid = byId('swatch-grid');
  grid.innerHTML = '';

  for (const swatch of SWATCHES) {
    const button = createEl('button', 'swatch-btn');
    button.type = 'button';
    button.style.backgroundColor = swatch.hex;
    button.dataset.hex = swatch.hex;
    button.title = `${swatch.name} (${swatch.hex})`;
    button.setAttribute('aria-label', `${swatch.name} swatch ${swatch.hex}`);

    button.addEventListener('click', () => {
      const layer = appState.outfit[appState.activeLayer];
      layer.color = swatch.hex;
      layer.enabled = true;
      renderLayerList();
      syncInspector();
      renderStudioStage();
    });

    grid.appendChild(button);
  }
}

/** Builds the right-hand panel and connects its controls. */
export function setupLayerPanel(): void {
  buildSwatchGrid();
  renderLayerList();
  syncInspector();

  const activeLayer = () => appState.outfit[appState.activeLayer];

  byId<HTMLSelectElement>('cut-select').addEventListener('change', (event) => {
    const layer = activeLayer();
    layer.itemId = (event.target as HTMLSelectElement).value;
    layer.enabled = true;
    renderLayerList();
    renderStudioStage();
  });

  byId<HTMLInputElement>('color-picker').addEventListener('input', (event) => {
    const hex = normalizeHex((event.target as HTMLInputElement).value);
    if (!hex) return;
    const layer = activeLayer();
    layer.color = hex;
    layer.enabled = true;
    renderLayerList();
    syncInspector();
    renderStudioStage();
  });

  // Typing a hex code: update everything except the text box itself, so typing is not interrupted
  byId<HTMLInputElement>('hex-input').addEventListener('input', (event) => {
    const hex = normalizeHex((event.target as HTMLInputElement).value);
    if (!hex) return;
    const layer = activeLayer();
    layer.color = hex;
    layer.enabled = true;
    renderLayerList();
    byId<HTMLInputElement>('color-picker').value = hex;
    showColorName(hex);
    markActiveSwatch(hex);
    renderStudioStage();
  });

  byId<HTMLInputElement>('size-slider').addEventListener('input', (event) => {
    const size = Number((event.target as HTMLInputElement).value);
    activeLayer().size = size;
    byId('size-readout').textContent = `${size}%`;
    renderStudioStage();
  });

  byId<HTMLInputElement>('height-slider').addEventListener('input', (event) => {
    const height = Number((event.target as HTMLInputElement).value);
    activeLayer().height = height;
    byId('height-readout').textContent = formatHeight(height);
    renderStudioStage();
  });
}
