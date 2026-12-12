/** Pop-up for the footer help links. Its text is filled in by features/support. */
export default function SupportModal() {
  return (
    <div id="support-modal" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="support-modal-title">
      <div className="card modal-card">
        <h3 id="support-modal-title" style={{fontSize: '1.4rem'}} />
        <p id="support-modal-body" className="status-note" style={{fontSize: '0.9375rem'}} />
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 6}}>
          <button type="button" id="support-modal-close" className="btn btn-primary btn-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
