import { $, $$ } from './utils.js';
// Transparent over the hero; after 40px: blur + faint border. Mobile: full-screen overlay with staggered links (CSS).
export function initNav() {
  const nav = $('[data-nav]'); if (!nav) return;
  const toggle = $('.nav__toggle', nav), menu = $('#nav-menu', nav), root = document.documentElement;
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  const set = (open) => {
    toggle.setAttribute('aria-expanded', String(open)); menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open)); root.classList.toggle('menu-open', open);
    $$('a, button', menu).forEach((el) => { el.tabIndex = open ? 0 : -1; });
  };
  set(false);
  toggle.addEventListener('click', () => set(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) set(false); });
}
