import {SUPPORT_ARTICLES, type SupportTopic} from '../../data/supportArticles';
import {byId, queryAll} from '../../lib/dom';

/** Footer help links open a small pop-up with a short explanation. */
export function setupSupportModal(): void {
  const modal = byId('support-modal');

  for (const link of queryAll('[data-support]')) {
    link.addEventListener('click', () => {
      const article = SUPPORT_ARTICLES[link.dataset.support as SupportTopic];
      if (!article) return;
      byId('support-modal-title').textContent = article.title;
      byId('support-modal-body').textContent = article.body;
      modal.classList.add('open');
    });
  }

  byId('support-modal-close').addEventListener('click', () => modal.classList.remove('open'));

  // Clicking the dimmed background closes it too
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.classList.remove('open');
  });
}
