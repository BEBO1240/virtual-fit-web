export function transferApiUrl(path: string): string {
  const configured = (import.meta.env.VITE_TRANSFER_API_URL as string | undefined)?.trim();
  const base = configured ? configured.replace(/\/+$/, '').replace(/\/api$/i, '') : '';
  return `${base}/${path.replace(/^\/+/, '')}`;
}
