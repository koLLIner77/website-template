import { $$, reduced } from './utils.js';
// Simple scroll reveals via IntersectionObserver (CSS handles the transition).
export function initReveal() {
  const els = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) return els.forEach((e) => e.classList.add('is-in'));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -10% 0px', threshold: .1 });
  els.forEach((e) => io.observe(e));
}
