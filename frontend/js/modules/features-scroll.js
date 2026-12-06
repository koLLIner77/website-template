import { $$, hasST, reduced } from './utils.js';
// Sticky stacked rows: as the next row arrives, the previous one scales back and dims (desktop only).
export function initFeatures() {
  if (reduced || !hasST()) return;
  gsap.matchMedia().add('(min-width: 900px)', () => {
    const rows = $$('.feature');
    rows.forEach((row, i) => {
      if (i === rows.length - 1) return;
      gsap.to(row, { scale: .92, opacity: .35, ease: 'none',
        scrollTrigger: { trigger: rows[i + 1], start: 'top 85%', end: 'top 16%', scrub: true } });
    });
  });
}
