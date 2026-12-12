/**
 * Thin wrappers around localStorage. Browsers throw when storage is blocked
 * (private mode, full disk), so none of these ever throw.
 */

export function saveText(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function saveJson(key: string, value: unknown): boolean {
  return saveText(key, JSON.stringify(value));
}

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function removeItem(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to clean up if storage is unavailable.
  }
}
