import type {ViewName} from '../state/appState';

export interface NavItem {
  view: ViewName;
  label: string;
}

/** The main pages, in the order they appear in the header, phone menu and footer. */
export const NAV_ITEMS: NavItem[] = [
  {view: 'home', label: 'Home'},
  {view: 'studio', label: 'Studio'},
  {view: 'inventory', label: 'Inventory'},
  {view: 'saved', label: 'Saved looks'},
];
