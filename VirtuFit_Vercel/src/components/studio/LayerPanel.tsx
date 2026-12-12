import {palette} from '../../data/palette';

/** Right column of the studio: garment layers, colour and fit. The layer rows and swatches are added by features/studio/layerPanel.ts. */
export default function LayerPanel() {
  return (
    <aside className="card studio-panel" aria-label="Garment layers and sizing">
      <h2 className="panel-title">Garment layers</h2>

      <div id="layer-list" className="layer-list" />

      <div className="form-group">
        <label htmlFor="cut-select" className="form-label" id="cut-select-label">
          Jacket silhouette
        </label>
        <select id="cut-select" className="input-field" />
      </div>

      <div className="form-group">
        <div className="slider-header">
          <span className="form-label">House swatches</span>
          <span id="active-swatch-name" className="status-note">
            Burgundy · {palette.burgundy}
          </span>
        </div>
        <div id="swatch-grid" className="swatch-grid" role="group" aria-label="Garment color swatches" />
      </div>

      <div className="form-group">
        <label htmlFor="hex-input" className="form-label">
          Custom hex shade
        </label>
        <div className="hex-row">
          <input id="color-picker" type="color" className="color-picker-native" defaultValue={palette.burgundy} aria-label="Pick custom garment color" />
          <input
            id="hex-input"
            type="text"
            className="input-field tabular"
            defaultValue={palette.burgundy}
            maxLength={7}
            placeholder={palette.burgundy}
            aria-label="Hex color value"
          />
        </div>
      </div>

      <div className="slider-block">
        <div className="slider-header">
          <label htmlFor="size-slider" className="form-label">
            Size
          </label>
          <span id="size-readout" className="status-note tabular">
            100%
          </span>
        </div>
        <input id="size-slider" type="range" min="80" max="125" step="1" defaultValue="100" className="range-input" />
      </div>

      <div className="slider-block">
        <div className="slider-header">
          <label htmlFor="height-slider" className="form-label">
            Height
          </label>
          <span id="height-readout" className="status-note tabular">
            0%
          </span>
        </div>
        <input id="height-slider" type="range" min="-15" max="15" step="1" defaultValue="0" className="range-input" />
      </div>
    </aside>
  );
}
