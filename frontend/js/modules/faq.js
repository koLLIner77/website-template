import { $, $$ } from './utils.js';
export function initFAQ() {
  $$('.faq__item').forEach((item) => {
    const q = $('.faq__q', item), panel = $('.faq__panel', item);
    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') !== 'true';
      q.setAttribute('aria-expanded', open); panel.dataset.open = open;
    });
  });
}
