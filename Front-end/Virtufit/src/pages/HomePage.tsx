import FeatureCard from '../components/home/FeatureCard';

const FEATURES = [
  {
    title: 'Two ways to add your photo',
    text: 'Upload a picture from your computer, or scan a QR code and send one straight from your phone.',
  },
  {
    title: 'Mix and match layers',
    text: 'Switch the jacket, shirt and trousers on or off on their own, then adjust size and height until it sits right.',
  },
  {
    title: 'Four house colors',
    text: 'Pick Burgundy, Warm Beige, Ivory or Soft Blue, or type in any hex color you like.',
  },
  {
    title: 'Compare before and after',
    text: 'Slide between your original photo and the outfit, then save the looks you like.',
  },
];

export default function HomePage() {
  return (
    <section id="view-home" className="view-section active" aria-labelledby="home-heading">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Your virtual fitting room</p>
          <h1 id="home-heading" className="hero-title">
            Find the look that feels like <em>you.</em>
          </h1>
          <p className="hero-subtitle">
            Put tailored jackets, silk shirts and pleated trousers on your own photo. Change the color, adjust the fit, and compare before and after in one calm space.
          </p>
          <div className="hero-cta-row">
            <button type="button" className="btn btn-primary" data-nav="studio">
              Open the studio
            </button>
            <button type="button" className="btn btn-secondary" data-nav="inventory">
              Browse inventory
            </button>
          </div>
          <div className="hero-meta">
            <span>Runs in your browser</span>
            <span aria-hidden="true">·</span>
            <span>Four house colors</span>
            <span aria-hidden="true">·</span>
            <span>Send photos from your phone</span>
          </div>
        </div>

        <div className="card hero-preview-card">
          <div className="preview-stage" id="home-preview-stage">
            <span className="preview-label"><span className="preview-label-dot" /> Studio preview</span>
            <canvas id="home-preview-canvas" width="600" height="800" aria-label="Preview of a blazer on a sample portrait" />
          </div>
          <div className="preview-card-footer">
            <span className="preview-caption">Palais Blazer · Vendôme Silk Shirt · Avenue Trouser</span>
            <button type="button" id="home-toggle-drape" className="btn btn-secondary btn-sm">
              Toggle burgundy blazer
            </button>
          </div>
        </div>
      </div>

      <div className="feature-grid">
        {FEATURES.map((feature, index) => (
          <FeatureCard key={feature.title} number={String(index + 1).padStart(2, '0')} {...feature} />
        ))}
      </div>
    </section>
  );
}
