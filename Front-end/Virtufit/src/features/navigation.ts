import {appState, type ViewName} from '../state/appState';
import {byId, queryAll} from '../lib/dom';

type ViewListener = (view: ViewName) => void;

const viewListeners: ViewListener[] = [];

/** Run something every time the person switches page. */
export function onViewChange(listener: ViewListener): void {
  viewListeners.push(listener);
}

/** Switches to another page (home, studio, inventory, saved or auth). */
export function showView(view: ViewName): void {
  appState.view = view;

  for (const section of queryAll('.view-section')) {
    section.classList.toggle('active', section.id === `view-${view}`);
  }
  for (const tab of queryAll('.nav-tab')) {
    tab.classList.toggle('active', tab.dataset.nav === view);
  }

  // Close the phone menu after picking a page
  byId('mobile-drawer').classList.remove('open');
  byId('mobile-menu-toggle').setAttribute('aria-expanded', 'false');

  viewListeners.forEach((listener) => listener(view));
}

/** Hooks up every [data-nav] button plus the phone menu toggle. */
export function setupNavigation(): void {
  for (const button of queryAll('[data-nav]')) {
    button.addEventListener('click', () => showView(button.dataset.nav as ViewName));
  }

  const menuButton = byId('mobile-menu-toggle');
  const drawer = byId('mobile-drawer');
  menuButton.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}
