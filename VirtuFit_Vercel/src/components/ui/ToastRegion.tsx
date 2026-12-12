/** Empty container that lib/toast.ts adds short messages to. */
export default function ToastRegion() {
  return <div id="toast-region" className="toast-region" aria-live="polite" aria-atomic="true" />;
}
