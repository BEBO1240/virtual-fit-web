/** Centre of the studio: the 3:4 stage with the before/after slider. */
export default function StagePanel() {
  return (
    <section className="card stage-panel" aria-label="Virtual drape stage">
      <div id="stage-viewport" className="stage-viewport">
        <canvas id="stage-original-canvas" className="stage-canvas" width="720" height="960" />
        <div id="drape-clip-layer" className="drape-clip-layer">
          <canvas id="stage-drape-canvas" className="stage-canvas" width="720" height="960" />
        </div>

        <span id="badge-original" className="compare-badge left">
          Original
        </span>
        <span id="badge-drape" className="compare-badge right">
          With outfit
        </span>

        <div id="compare-divider" className="compare-divider" style={{left: '50%'}}>
          <button type="button" id="compare-handle" className="compare-handle" aria-label="Drag to compare the original and the outfit">
            ↔
          </button>
        </div>

        <div id="stage-empty" className="stage-empty">
          <h3 style={{fontSize: '1.35rem'}}>Add a photo to get started</h3>
          <p className="status-note" style={{maxWidth: '30ch'}}>
            Upload a photo, send one from your phone, or try our sample photo.
          </p>
          <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center'}}>
            <button type="button" id="btn-empty-sample" className="btn btn-primary btn-sm">
              Load sample photo
            </button>
            <button type="button" id="btn-empty-upload" className="btn btn-secondary btn-sm">
              Upload a photo
            </button>
          </div>
        </div>

        <div id="stage-skeleton" className="stage-skeleton" aria-hidden="true" />
      </div>

      <div className="compare-range-wrap">
        <span>Original</span>
        <input
          id="compare-slider"
          type="range"
          min="0"
          max="100"
          defaultValue="50"
          className="range-input"
          aria-label="Compare the original photo and the outfit"
        />
        <span>With outfit</span>
      </div>

      <div className="stage-actions">
        <button type="button" id="btn-try-on" className="btn btn-primary">Try on with AI</button>
        <button type="button" id="btn-save-look" className="btn btn-primary">
          Save look
        </button>
        <button type="button" id="btn-remove-photo" className="btn btn-secondary">
          Remove photo
        </button>
      </div>
      <p id="try-on-status" className="status-note" role="status" aria-live="polite" />
      <div id="try-on-error" className="error-note" role="alert" />
      <div id="try-on-result-wrap" hidden>
        <h3>Generated try-on</h3>
        <img id="try-on-result" className="try-on-result" alt="AI generated virtual try-on result" />
      </div>
    </section>
  );
}
