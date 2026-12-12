import {NAV_ITEMS} from '../../data/navigation';

/** Tab buttons for the main pages. Home starts out highlighted. */
function NavTabs() {
  return NAV_ITEMS.map(({view, label}) => (
    <button key={view} type="button" className={view === 'home' ? 'nav-tab active' : 'nav-tab'} data-nav={view}>
      {label}
    </button>
  ));
}

export default function Header() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand-link" data-nav="home" aria-label="VirtuFit home">
          <span className="brand-symbol" aria-hidden="true">V</span>
          <span className="brand-wordmark">VirtuFit</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          <NavTabs />
        </nav>

        <div className="topbar-actions">
          <button type="button" id="header-auth-btn" className="btn btn-secondary btn-sm">
            Log in
          </button>
          <button type="button" id="mobile-menu-toggle" className="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer">
            Menu
          </button>
        </div>
      </div>

      <div id="mobile-drawer" className="mobile-drawer" aria-label="Mobile navigation">
        <NavTabs />
      </div>
    </header>
  );
}
