import {palette} from '../../data/palette';
import {GARMENTS, SAMPLE_PORTRAIT_URL, type Garment} from '../../data/garments';
import {findSwatchName, shadeColor} from '../../lib/color';
import {byId, createEl, queryAll} from '../../lib/dom';
import {showToast} from '../../lib/toast';
import {appState} from '../../state/appState';
import {showView} from '../navigation';
import {renderLayerList, syncInspector} from '../studio/layerPanel';
import {setPortraitFromSource} from '../studio/stage';

/** A simple drawn garment, used for catalogue items that have no product photo. */
function buildGarmentThumbnail(garment: Garment): string {
  const fill = garment.color;
  const outline = shadeColor(fill, -0.2);
  const highlight = shadeColor(fill, 0.2);
  let shape: string;

  if (garment.category === 'jacket') {
    shape =
      `<path d="M90 66 L150 66 L172 90 L190 250 L158 254 L148 145 L144 265 L122 265 L122 148 L118 148 L118 265 L96 265 L92 145 L82 254 L50 250 L68 90 Z" fill="${fill}" stroke="${outline}" stroke-width="2"/>` +
      `<path d="M98 66 L120 132 L142 66" fill="${highlight}" opacity="0.35"/>`;
  } else if (garment.category === 'shirt') {
    shape =
      `<path d="M98 68 L142 68 L168 88 L184 240 L156 244 L148 136 L146 250 L94 250 L92 136 L84 244 L56 240 L72 88 Z" fill="${fill}" stroke="${outline}" stroke-width="2"/>` +
      `<line x1="120" y1="84" x2="120" y2="246" stroke="${outline}" stroke-width="1.5"/>`;
  } else {
    shape =
      `<path d="M84 56 L156 56 L166 135 L158 278 L124 278 L120 142 L116 278 L82 278 L74 135 Z" fill="${fill}" stroke="${outline}" stroke-width="2"/>` +
      `<line x1="100" y1="74" x2="98" y2="270" stroke="${highlight}" stroke-width="1.5"/>` +
      `<line x1="140" y1="74" x2="142" y2="270" stroke="${highlight}" stroke-width="1.5"/>`;
  }

  return (
    '<svg viewBox="0 0 240 320" width="100%" height="100%" aria-hidden="true">' +
    `<rect width="240" height="320" fill="${palette.ivory}"/>` +
    `<rect x="12" y="12" width="216" height="296" rx="10" fill="none" stroke="${palette.warmBeige}" stroke-width="1"/>` +
    shape +
    '</svg>'
  );
}

/** Puts a garment on the stage and opens the studio. */
function tryInStudio(garment: Garment): void {
  const layer = appState.outfit[garment.category];
  appState.activeLayer = garment.category;
  layer.enabled = true;
  layer.itemId = garment.id;
  layer.color = garment.color;

  if (!appState.portrait) setPortraitFromSource(SAMPLE_PORTRAIT_URL);

  renderLayerList();
  syncInspector();
  showView('studio');
  showToast(`${garment.name} applied to ${garment.category}`);
}

function createGarmentCard(garment: Garment): HTMLElement {
  const card = createEl('article', 'card garment-card');

  const media = createEl('div', 'garment-media');
  if (garment.photo) {
    const photo = createEl('img');
    photo.src = garment.photo;
    photo.alt = garment.name;
    photo.referrerPolicy = 'no-referrer';
    photo.onerror = () => {
      media.innerHTML = buildGarmentThumbnail(garment);
    };
    media.appendChild(photo);
  } else {
    media.innerHTML = buildGarmentThumbnail(garment);
  }

  const body = createEl('div', 'garment-body');

  const meta = createEl('div', 'garment-meta');
  meta.innerHTML = `<span>${garment.categoryLabel}</span><span aria-hidden="true">·</span><span>${garment.fabric}</span>`;

  const title = createEl('h3', 'garment-title', garment.name);

  const colorLine = createEl('div', 'garment-color-line');
  const swatchDot = createEl('span', 'mini-swatch');
  swatchDot.style.backgroundColor = garment.color;
  colorLine.append(swatchDot, createEl('span', undefined, findSwatchName(garment.color)));

  const tryButton = createEl('button', 'btn btn-primary btn-sm', 'Try in studio');
  tryButton.type = 'button';
  tryButton.style.marginTop = '8px';
  tryButton.addEventListener('click', () => tryInStudio(garment));

  body.append(meta, title, colorLine, tryButton);
  card.append(media, body);
  return card;
}

export function renderInventory(): void {
  const grid = byId('inventory-grid');
  grid.innerHTML = '';

  const visible = GARMENTS.filter((garment) => appState.inventoryFilter === 'all' || garment.category === appState.inventoryFilter);
  for (const garment of visible) {
    grid.appendChild(createGarmentCard(garment));
  }
}

/** Connects the All / Jacket / Shirt / Trousers filter and draws the grid. */
export function setupInventory(): void {
  const filterButtons = queryAll('[data-filter]');

  for (const button of filterButtons) {
    button.addEventListener('click', () => {
      appState.inventoryFilter = button.dataset.filter as typeof appState.inventoryFilter;
      filterButtons.forEach((other) => other.classList.toggle('active', other === button));
      renderInventory();
    });
  }

  renderInventory();
}
