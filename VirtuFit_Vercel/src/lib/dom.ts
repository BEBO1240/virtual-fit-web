/** Gets an element by id, with a clear error if the markup and code get out of sync. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Expected an element with id "${id}" but none was found.`);
  return element as T;
}

/** Shorthand for querySelectorAll that returns a real array. */
export function queryAll<T extends Element = HTMLElement>(selector: string): T[] {
  return Array.from(document.querySelectorAll<T>(selector));
}

/** Shows an inline error/status note (they are hidden until they get the "visible" class). */
export function showNote(element: HTMLElement, message: string): void {
  element.textContent = message;
  element.classList.add('visible');
}

export function clearNote(element: HTMLElement): void {
  element.classList.remove('visible');
}

/** Creates an element in one line: createEl('h3', 'garment-title', 'Blazer'). */
export function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}
