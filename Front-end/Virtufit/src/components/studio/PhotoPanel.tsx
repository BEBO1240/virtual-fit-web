/** Left column of the studio: choose how to add a photo. */
export default function PhotoPanel() {
  return (
    <aside className="card studio-panel photo-panel" aria-label="Your photo">
      <div className="photo-panel-heading">
        <span className="photo-panel-kicker">STEP 01</span>
        <h2 className="panel-title">Add your photo</h2>
        <p className="status-note">Start with a photo of yourself to preview your look.</p>
      </div>

      <div className="source-tabs" role="tablist" aria-label="Photo input method">
        <button type="button" className="source-tab active" role="tab" aria-selected="true" data-source-tab="upload">
          Upload
        </button>
        <button type="button" className="source-tab" role="tab" aria-selected="false" data-source-tab="qr">
          Phone QR
        </button>
      </div>

      <div id="pane-upload" className="source-pane active">
        <label id="upload-dropzone" className="upload-dropzone" htmlFor="file-upload-input">
          <span className="upload-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15.5v3A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <strong className="upload-title">Drop your photo here</strong>
          <span className="status-note upload-description">or browse from your device</span>
          <span className="btn btn-secondary btn-sm">Choose a photo</span>
          <span className="upload-file-hint">JPG, PNG or WebP · Up to 15 MB</span>
        </label>
        <input id="file-upload-input" type="file" accept="image/*" className="sr-only" />
        <div id="upload-error" className="error-note" role="alert" />
      </div>

      <div className="form-group clothing-upload-group">
        <label htmlFor="clothing-file-input" className="form-label">
          Garment photo <span className="optional-label">For AI try-on</span>
        </label>
        <input id="clothing-file-input" type="file" accept="image/jpeg,image/png,image/webp" className="input-field" />
        <img id="clothing-preview" className="try-on-clothing-preview" alt="Selected clothing image preview" hidden />
        <p id="clothing-file-name" className="status-note" aria-live="polite">Choose a JPEG, PNG or WebP image (up to 15 MB).</p>
        <div id="clothing-error" className="error-note" role="alert" />
      </div>

      <div id="pane-qr" className="source-pane qr-pane">
        <div className="qr-instructions">
          <span className="qr-step-number">01</span>
          <p><strong>Open your camera</strong><span>Scan the code with your phone to open a photo upload page.</span></p>
        </div>
        <div id="qr-container" className="qr-box" aria-label="QR code for mobile photo upload" />
        <p id="qr-status" className="qr-status status-note" aria-live="polite">
          Waiting for photo from phone…
        </p>
        <div className="qr-actions">
          <button type="button" id="btn-refresh-qr" className="btn btn-secondary btn-sm">
            New QR session
          </button>
          <a id="qr-mobile-link" href="#m-pending" target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
            Open phone link
          </a>
        </div>
        <div id="qr-error" className="error-note" role="alert" />
      </div>

      <div className="sample-photo-callout">
        <div>
          <strong>Just exploring?</strong>
          <span className="status-note">Try the studio with a sample photo.</span>
        </div>
        <button type="button" id="btn-load-sample" className="btn btn-secondary btn-sm">Use sample</button>
      </div>
    </aside>
  );
}
