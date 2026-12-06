import { $, $$, hasGSAP, reduced } from './utils.js';
// <div class="marquee" data-marquee data-speed="40" data-direction="left"><div class="marquee__track">…items…</div></div>
// Seamless loop: items repeat until one "unit" is wider than the viewport. Pauses (eased) on hover / focus.
export function initMarquee() {
  const items = $$('[data-marquee]');
  if (reduced || !hasGSAP()) return items.forEach((el) => {
    el.style.overflowX = 'auto'; el.tabIndex = 0; el.setAttribute('role', 'group');   // static, keyboard-scrollable strip (a group, so it is not a duplicate landmark)
    if (el.dataset.labelBy) el.setAttribute('aria-labelledby', el.dataset.labelBy);
  });
  const builders = items.map((el) => {
    const track = $('.marquee__track', el), originals = [...track.children];
    const speed = +el.dataset.speed || 40, left = el.dataset.direction !== 'right';
    let tween;
    const slow = (to) => tween && gsap.to(tween, { timeScale: to, duration: .5, ease: 'power2.out', overwrite: true });
    el.addEventListener('mouseenter', () => slow(0));
    el.addEventListener('mouseleave', () => slow(1));
    el.addEventListener('focusin', () => slow(0));
    el.addEventListener('focusout', () => slow(1));
    return () => {
      const ts = tween ? tween.timeScale() : 1;
      tween?.kill(); $$('[data-clone]', track).forEach((n) => n.remove()); gsap.set(track, { x: 0 });
      const unit = track.scrollWidth;
      if (!unit) return;
      const k = Math.max(1, Math.ceil(el.clientWidth / unit));
      for (let i = 0; i < 2 * k - 1; i++) originals.forEach((n) => { const c = n.cloneNode(true); c.dataset.clone = ''; c.setAttribute('aria-hidden', 'true'); track.append(c); });
      const dist = unit * k;
      tween = gsap.fromTo(track, { x: left ? 0 : -dist }, { x: left ? -dist : 0, duration: dist / speed, ease: 'none', repeat: -1 });
      tween.timeScale(ts);
    };
  });
  const run = () => builders.forEach((b) => b());
  let t; const later = () => { clearTimeout(t); t = setTimeout(run, 150); };
  run();
  window.addEventListener('resize', later);
  document.addEventListener('i18n:change', later);
  document.fonts?.ready.then(later);
}
