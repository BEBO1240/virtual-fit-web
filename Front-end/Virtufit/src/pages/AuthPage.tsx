import GoogleIcon from '../components/ui/GoogleIcon';

export default function AuthPage() {
  return (
    <section id="view-auth" className="view-section" aria-labelledby="auth-heading">
      <div className="auth-wrap">
        <div className="card auth-card">
          <div>
            <h1 id="auth-heading" style={{fontSize: '1.85rem'}}>
              Welcome to VirtuFit
            </h1>
            <p className="status-note" style={{marginTop: 4}}>
              Sign in to keep your saved looks under your name. Your details stay in this browser.
            </p>
          </div>

          <div className="segmented-toggle" role="tablist" aria-label="Authentication mode">
            <button type="button" id="auth-tab-signin" className="segmented-btn active" role="tab" aria-selected="true">
              Sign in
            </button>
            <button type="button" id="auth-tab-signup" className="segmented-btn" role="tab" aria-selected="false">
              Sign up
            </button>
          </div>

          <form id="auth-form" style={{display: 'flex', flexDirection: 'column', gap: 14}} noValidate>
            <div id="auth-username-group" className="form-group" style={{display: 'none'}}>
              <label htmlFor="auth-username" className="form-label">
                Username
              </label>
              <input id="auth-username" type="text" className="input-field" placeholder="claire_atelier" autoComplete="username" />
            </div>

            <div className="form-group">
              <label htmlFor="auth-email" className="form-label">
                Email
              </label>
              <input id="auth-email" type="email" className="input-field" placeholder="you@example.com" autoComplete="email" required />
            </div>

            <div className="form-group">
              <label htmlFor="auth-password" className="form-label">
                Password
              </label>
              <input id="auth-password" type="password" className="input-field" placeholder="At least 6 characters" autoComplete="current-password" required />
            </div>

            <div id="auth-message" className="form-message" role="alert" />

            <button type="submit" id="auth-submit-btn" className="btn btn-primary btn-block">
              Sign in
            </button>
          </form>

          <div className="auth-divider">or</div>

          <button type="button" id="btn-google-auth" className="btn btn-secondary btn-block">
            <GoogleIcon />
            Continue with Google
          </button>
        </div>
      </div>
    </section>
  );
}
