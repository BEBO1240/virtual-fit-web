import PageHeader from '../components/ui/PageHeader';

export default function SavedLooksPage() {
  return (
    <section id="view-saved" className="view-section" aria-labelledby="saved-heading">
      <PageHeader id="saved-heading" title="Saved looks" intro="Looks you save in the studio are kept in this browser.">
        <button type="button" className="btn btn-secondary" data-nav="studio">
          Return to studio
        </button>
      </PageHeader>

      <div id="saved-grid" className="catalog-grid" />

      <div id="saved-empty" className="card empty-state" style={{display: 'none'}}>
        <h3 style={{fontSize: '1.4rem'}}>No saved looks yet</h3>
        <p className="status-note" style={{maxWidth: '42ch'}}>
          Open the studio, add a photo and save a look. It will show up here.
        </p>
        <button type="button" className="btn btn-primary" data-nav="studio">
          Open the studio
        </button>
      </div>
    </section>
  );
}
