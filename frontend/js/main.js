import { mountLayout } from './modules/layout.js';
import { initI18n } from './modules/i18n.js';
import { initNav } from './modules/nav.js';
import { initHero } from './modules/hero.js';
import { initReveal } from './modules/reveal.js';
import { initCounters } from './modules/counters.js';
import { initMarquee } from './modules/marquee.js';
import { initFeatures } from './modules/features-scroll.js';
import { initPricing } from './modules/pricing.js';
import { initFAQ } from './modules/faq.js';
import { initForms } from './modules/forms.js';
import { initPortal } from './modules/portal.js';
import { hasST } from './modules/utils.js';

mountLayout();
await initI18n();            // text must exist before hero split, marquee clones and counters measure anything
if (hasST()) gsap.registerPlugin(ScrollTrigger);
initNav(); initHero(); initReveal(); initCounters(); initMarquee(); initFeatures(); initPricing(); initFAQ(); initForms(); initPortal();
// placeholder links (href="#") should not jump to the top
document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#"]'); if (a) e.preventDefault(); });
if (hasST()) {
  document.addEventListener('i18n:change', () => requestAnimationFrame(() => ScrollTrigger.refresh()));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
