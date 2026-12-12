/** fetch() that gives up after `timeoutMs` instead of hanging forever. */
export async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {...init, signal: controller.signal});
  } finally {
    clearTimeout(timer);
  }
}

/** True when the app is served over http(s) and the browser thinks it is online. */
export function canReachServer(): boolean {
  return window.location.protocol.startsWith('http') && navigator.onLine;
}
