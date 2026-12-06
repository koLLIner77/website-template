import { $, $$, hasGSAP, reduced } from './utils.js';
// Headline reveals line by line (each line slides up out of its own mask), then subtitle + CTA fade up.
export function initHero() {
  const title = $('[data-hero-title]'); if (!title) return;
  const wrap = () => $$('.line', title).forEach((line) => { line.innerHTML = `<span class="line__in">${line.textContent.trim()}</span>`; });
  wrap();
  document.addEventListener('i18n:change', wrap);
  if (reduced || !hasGSAP()) return;
  gsap.timeline({ defaults: { ease: 'power4.out' }, delay: .15 })
    .from('.line__in', { yPercent: 120, duration: 1.2, stagger: .18 })
    .from('[data-hero-fade]', { y: 16, opacity: 0, duration: .9, stagger: .12 }, '-=.7');
}
