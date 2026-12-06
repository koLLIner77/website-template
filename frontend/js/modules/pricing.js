import { $, $$, hasGSAP, reduced } from './utils.js';
import { translate } from './i18n.js';
// One-time / Monthly support toggle: prices count to the new value, period label swaps.
export function initPricing() {
  const btns = $$('[data-billing]'); if (!btns.length) return;
  const prices = $$('[data-once]');
  const set = (mode) => {
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.billing === mode)));
    $$('[data-period]').forEach((p) => { p.dataset.i18n = mode === 'once' ? 'pricing.perOnce' : 'pricing.perMonth'; translate(p.parentElement); });
    prices.forEach((p) => {
      const to = +p.dataset[mode], from = +p.textContent.replace(/\D/g, '') || 0;
      if (reduced || !hasGSAP()) { p.textContent = to; return; }
      gsap.killTweensOf(p._o); const o = p._o = { v: from };
      gsap.to(o, { v: to, duration: .7, ease: 'power3.out', onUpdate: () => { p.textContent = Math.round(o.v); } });
    });
  };
  btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.billing)));
}
