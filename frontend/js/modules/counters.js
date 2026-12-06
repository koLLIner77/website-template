import { $$, hasST, reduced } from './utils.js';
// <span data-count="47" data-suffix="%" data-decimals="0">47%</span>; HTML holds the final value (no-JS safe).
export function initCounters() {
  const fmt = (el, v) => { el.textContent = v.toFixed(+el.dataset.decimals || 0) + (el.dataset.suffix || ''); };
  $$('[data-count]').forEach((el) => {
    if (reduced || !hasST()) return;
    const end = parseFloat(el.dataset.count), o = { v: 0 }; fmt(el, 0);
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => fmt(el, o.v) }) });
  });
}
