import {NAV_ITEMS} from '../../data/navigation';
import {SUPPORT_ARTICLES, type SupportTopic} from '../../data/supportArticles';

const PRIVACY_TOPICS: SupportTopic[] = ['privacy', 'biometric', 'drape'];
const HELP_TOPICS: SupportTopic[] = ['qr', 'sizing'];

function SupportColumn({title, topics}: {title: string; topics: SupportTopic[]}) {
  return (
    <div className="footer-col">
      <h4>{title}</h4>
      <ul className="footer-links">
        {topics.map((topic) => (
          <li key={topic}>
            <button type="button" className="footer-link-btn" data-support={topic}>
              {SUPPORT_ARTICLES[topic].title}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-col">
          <span className="brand-link" style={{fontSize: '1.35rem', display: 'inline-block', marginBottom: 10}}>
            VirtuFit
          </span>
          <p className="status-note" style={{maxWidth: '28ch'}}>
            Try tailored pieces on your own photo before you decide what to wear.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <ul className="footer-links">
            {NAV_ITEMS.map(({view, label}) => (
              <li key={view}>
                <button type="button" className="footer-link-btn" data-nav={view}>
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <SupportColumn title="Privacy" topics={PRIVACY_TOPICS} />
        <SupportColumn title="Help" topics={HELP_TOPICS} />
      </div>

      <div className="footer-bottom">
        <span>VirtuFit</span>
        <span>Private 2D virtual try-on</span>
      </div>
    </footer>
  );
}
