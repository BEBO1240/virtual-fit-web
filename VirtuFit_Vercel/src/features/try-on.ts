import {byId, clearNote, showNote} from '../lib/dom';
import {appState} from '../state/appState';

const MAX_IMAGE_SIZE = 15 * 1024 * 1024;
const POLL_INTERVAL_MS = 2_000;
const MAX_WAIT_MS = 15 * 60_000;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
let activeRequest = 0;
let activeController: AbortController | null = null;
let resultObjectUrl: string | null = null;

function apiUrl(path: string): string {
  // Empty VITE_API_URL => same-origin "/api/v1/..." (Vercel rewrites forward it to the AI service, so no CORS).
  const configured = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').trim();
  const base = configured.replace(/\/+$/, '').replace(/\/api\/v1(?:\/try-on)?$/i, '').replace(/\/api$/i, '');
  return `${base}/api/v1/${path.replace(/^\/+/, '')}`;
}

/** Finds an image inside a JSON reply (base64 / data URL / link) for services that answer in one call. */
async function inlineImage(data: Record<string, unknown>): Promise<Blob | null> {
  for (const key of ['image_base64', 'result_base64', 'image', 'result', 'output', 'result_image', 'generated_image']) {
    const value = data[key];
    if (typeof value !== 'string' || value.length < 100) continue;
    if (value.startsWith('data:image')) return (await fetch(value)).blob();
    if (/^[A-Za-z0-9+/=\s]+$/.test(value)) {
      const bytes = Uint8Array.from(atob(value.replace(/\s/g, '')), (c) => c.charCodeAt(0));
      return new Blob([bytes], {type: 'image/png'});
    }
  }
  for (const key of ['result_url', 'image_url', 'output_url', 'url']) {
    const value = data[key];
    if (typeof value === 'string' && /^(https?:\/\/|\/)/.test(value)) {
      const response = await fetch(value);
      if (response.ok && (response.headers.get('content-type') ?? '').startsWith('image/')) return response.blob();
    }
  }
  return null;
}

function responseError(data: unknown, fallback: string): string {
  if (data && typeof data === 'object') {
    const detail = (data as {detail?: unknown; error?: unknown}).detail ?? (data as {error?: unknown}).error;
    if (typeof detail === 'string') return detail;
    if (detail && typeof detail === 'object' && 'message' in detail && typeof detail.message === 'string') return detail.message;
  }
  return fallback;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return await response.json() as Record<string, unknown>;
  } catch {
    throw new Error(`The try-on service returned an invalid response (HTTP ${response.status}).`);
  }
}

function portraitFile(): Promise<File> {
  const portrait = appState.portrait;
  if (!portrait) return Promise.reject(new Error('Upload or choose a sample person photo first.'));
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = portrait instanceof HTMLCanvasElement ? portrait.width : portrait.naturalWidth;
    canvas.height = portrait instanceof HTMLCanvasElement ? portrait.height : portrait.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) return reject(new Error('Could not prepare the person image.'));
    context.drawImage(portrait, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('Could not prepare the person image.'));
      resolve(new File([blob], 'person.png', {type: 'image/png'}));
    }, 'image/png');
  });
}

function validateFile(file: File, label: string): void {
  if (!IMAGE_TYPES.has(file.type)) throw new Error(`${label} must be a JPEG, PNG, or WebP image.`);
  if (file.size > MAX_IMAGE_SIZE) throw new Error(`${label} must be 15 MB or smaller.`);
  if (file.size === 0) throw new Error(`${label} is empty. Choose another image.`);
}

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Request cancelled', 'AbortError'));
    let timer: number;
    let cancel: () => void;
    const finish = () => {
      window.clearTimeout(timer);
      signal.removeEventListener('abort', cancel);
    };
    timer = window.setTimeout(() => {
      finish();
      resolve();
    }, ms);
    cancel = () => {
      finish();
      reject(new DOMException('Request cancelled', 'AbortError'));
    };
    signal.addEventListener('abort', cancel, {once: true});
  });
}

async function requestJson(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  const response = await fetch(url, init);
  const data = await readJson(response);
  if (!response.ok) throw new Error(responseError(data, `Try-on request failed (HTTP ${response.status}).`));
  return data;
}

export function setupTryOn(): void {
  const button = byId<HTMLButtonElement>('btn-try-on');
  const clothingInput = byId<HTMLInputElement>('clothing-file-input');
  const fileName = byId('clothing-file-name');
  const clothingPreview = byId<HTMLImageElement>('clothing-preview');
  const errorBox = byId('try-on-error');
  const status = byId('try-on-status');
  const resultWrap = byId('try-on-result-wrap');
  const resultImage = byId<HTMLImageElement>('try-on-result');
  let clothingFile: File | null = null;
  let clothingObjectUrl: string | null = null;

  function showResult(blob: Blob, requestId: number): void {
    if (!blob.size) throw new Error('The try-on service returned an empty image.');
    if (requestId !== activeRequest) return;
    resultObjectUrl = URL.createObjectURL(blob);
    resultImage.src = resultObjectUrl;
    resultWrap.hidden = false;
    status.textContent = 'Your AI try-on is ready.';
    button.textContent = 'Try another look';
  }

  resultImage.addEventListener('error', () => {
    if (!resultImage.src.startsWith('blob:')) return;
    resultWrap.hidden = true;
    status.textContent = 'The generated image could not be displayed.';
    showNote(errorBox, 'The try-on service returned an image the browser could not open. Please retry.');
    if (resultObjectUrl) URL.revokeObjectURL(resultObjectUrl);
    resultObjectUrl = null;
  });

  clothingInput.addEventListener('change', () => {
    clearNote(byId('clothing-error'));
    button.textContent = 'Try on with AI';
    const selected = clothingInput.files?.[0] ?? null;
    if (!selected) return;
    try {
      validateFile(selected, 'Clothing image');
      clothingFile = selected;
      fileName.textContent = selected.name;
      if (clothingObjectUrl) URL.revokeObjectURL(clothingObjectUrl);
      clothingObjectUrl = URL.createObjectURL(selected);
      clothingPreview.src = clothingObjectUrl;
      clothingPreview.hidden = false;
    } catch (error) {
      clothingFile = null;
      if (clothingObjectUrl) URL.revokeObjectURL(clothingObjectUrl);
      clothingObjectUrl = null;
      clothingPreview.removeAttribute('src');
      clothingPreview.hidden = true;
      showNote(byId('clothing-error'), (error as Error).message);
      fileName.textContent = 'Choose a JPEG, PNG or WebP image (up to 15 MB).';
    }
  });

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    activeController?.abort();
    const requestId = ++activeRequest;
    const controller = new AbortController();
    activeController = controller;
    const startedAt = Date.now();
    const timeout = window.setTimeout(() => controller.abort(), MAX_WAIT_MS);
    button.disabled = true;
    clearNote(errorBox);
    resultWrap.hidden = true;
    status.textContent = 'Preparing your images…';
    if (resultObjectUrl) {
      resultImage.removeAttribute('src');
      URL.revokeObjectURL(resultObjectUrl);
    }
    resultObjectUrl = null;

    try {
      if (!clothingFile) throw new Error('Choose a clothing image first.');
      const person = await portraitFile();
      validateFile(person, 'Person image');
      validateFile(clothingFile, 'Clothing image');

      const form = new FormData();
      form.append('person_image', person);
      form.append('clothing_image', clothingFile);
      status.textContent = 'The AI is generating your try-on… this can take a minute.';
      const submitResponse = await fetch(apiUrl('try-on'), {method: 'POST', body: form, signal: controller.signal});
      const submitType = (submitResponse.headers.get('content-type') ?? '').toLowerCase();
      if (submitResponse.ok && submitType.startsWith('image/')) {
        showResult(await submitResponse.blob(), requestId); // service answers with the finished picture
        return;
      }
      const submitted = await readJson(submitResponse);
      if (!submitResponse.ok) throw new Error(responseError(submitted, `Try-on request failed (HTTP ${submitResponse.status}).`));
      const inline = await inlineImage(submitted);
      if (inline) {
        showResult(inline, requestId);
        return;
      }
      const jobId = submitted.job_id;
      if (typeof jobId !== 'string' || !jobId.trim()) throw new Error('The try-on service did not return an image or a job ID.');
      const statusUrl = apiUrl(`jobs/${encodeURIComponent(jobId)}`);
      while (Date.now() - startedAt < MAX_WAIT_MS) {
        await delay(POLL_INTERVAL_MS, controller.signal);
        if (requestId !== activeRequest) return;
        const job = await requestJson(statusUrl, {signal: controller.signal});
        const state = job.status;
        if (state === 'failed') throw new Error(responseError(job, 'Try-on generation failed. Please try again.'));
        if (state === 'completed') {
          status.textContent = 'Generation complete. Retrieving your result…';
          const result = await fetch(apiUrl(`jobs/${encodeURIComponent(jobId)}/result`), {signal: controller.signal});
          if (!result.ok) {
            let detail: Record<string, unknown> = {};
            try { detail = await result.json() as Record<string, unknown>; } catch { /* use fallback below */ }
            throw new Error(responseError(detail, `Could not retrieve the generated image (HTTP ${result.status}).`));
          }
          if (!(result.headers.get('content-type') ?? '').toLowerCase().startsWith('image/')) {
            throw new Error('The try-on service returned a result that is not an image.');
          }
          showResult(await result.blob(), requestId);
          return;
        }
        if (!['queued', 'pending', 'processing', 'running'].includes(String(state))) {
          throw new Error(`The try-on service returned an unknown job status: ${String(state)}.`);
        }
        status.textContent = state === 'queued' || state === 'pending'
          ? 'Your request is queued…'
          : 'The AI is generating your try-on…';
      }
      throw new Error('Generation took longer than 15 minutes. Please check the AI service and retry.');
    } catch (error) {
      if (requestId !== activeRequest) return;
      if ((error as Error).name === 'AbortError' && Date.now() - startedAt >= MAX_WAIT_MS) {
        showNote(errorBox, 'Generation took longer than 15 minutes. Please check the AI service and retry.');
      } else if ((error as Error).name !== 'AbortError') {
        const message = (error as Error).name === 'TypeError'
          ? 'Could not reach the try-on service. Check that the AI tunnel is running and the URL is up to date.'
          : (error as Error).message || 'Try-on failed. Please try again.';
        showNote(errorBox, message);
      }
      button.textContent = 'Try again';
      status.textContent = 'Try-on did not complete.';
    } finally {
      window.clearTimeout(timeout);
      if (activeController === controller) activeController = null;
      if (requestId === activeRequest) button.disabled = false;
    }
  });

  window.addEventListener('beforeunload', () => {
    activeRequest++;
    activeController?.abort();
    activeController = null;
    if (resultObjectUrl) URL.revokeObjectURL(resultObjectUrl);
    if (clothingObjectUrl) URL.revokeObjectURL(clothingObjectUrl);
  });
}
