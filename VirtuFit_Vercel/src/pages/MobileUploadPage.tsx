/** The screen a phone sees after scanning the studio's QR code. */
export default function MobileUploadPage() {
  return (
    <section id="mobile-transfer-screen" className="mobile-transfer-screen" aria-labelledby="mobile-heading">
      <div className="card" style={{padding: 24, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div>
          <span className="brand-link" style={{fontSize: '1.35rem', cursor: 'default'}}>
            VirtuFit
          </span>
          <h1 id="mobile-heading" style={{fontSize: '1.6rem', marginTop: 8}}>
            Send photo to studio
          </h1>
          <p id="mobile-session-text" className="status-note" style={{marginTop: 4}} />
        </div>

        <label className="mobile-upload-label" htmlFor="mobile-file-input">
          Take or choose a photo
          <input id="mobile-file-input" type="file" accept="image/*" capture="user" className="sr-only" />
        </label>

        <div id="mobile-preview-box" className="mobile-preview-box">
          <img id="mobile-preview-img" alt="Selected portrait preview" />
        </div>

        <div id="mobile-status" className="status-note" aria-live="polite">
          Your photo is shrunk to 640px and sent straight to the studio on your computer.
        </div>
        <div id="mobile-error" className="error-note" role="alert" />
      </div>
    </section>
  );
}
