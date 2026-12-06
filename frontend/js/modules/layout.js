// Shared chrome (SVG sprite, nav, footer). Every visible string is a data-i18n key.
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="i-logo" viewBox="0 0 16 16"><path fill="currentColor" d="M8 0l2.2 5.8L16 8l-5.8 2.2L8 16l-2.2-5.8L0 8l5.8-2.2z"/></symbol>
<symbol id="i-check" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M3 8.5l3.2 3L13 4.5"/></symbol>
<symbol id="i-x" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M4 4l8 8M12 4l-8 8"/></symbol>
<symbol id="i-plus" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" d="M8 2v12M2 8h12"/></symbol>
<symbol id="i-grid" viewBox="0 0 16 16"><path fill="none" stroke="currentColor" stroke-width="1.4" d="M2.5 2.5h4.5v4.5H2.5zM9 2.5h4.5V7H9zM2.5 9H7v4.5H2.5zM9 9h4.5v4.5H9z"/></symbol>
</defs></svg>`;

const home = document.body.dataset.page === 'home';
const h = (id) => (home ? `#${id}` : `index.html#${id}`);
const top = home ? '#hero' : 'index.html';

// Button with the text-roll hover (two stacked copies of the label).
const roll = (key) => `<span class="btn__roll"><span class="btn__t" data-i18n="${key}"></span><span class="btn__t btn__t--b" aria-hidden="true" data-i18n="${key}"></span></span>`;

const langSwitch = (cls = '') => `<div class="lang ${cls}" role="group" data-i18n-attr="aria-label:nav.language">
  <button type="button" data-lang="uz" lang="uz" aria-pressed="false">UZ</button><span aria-hidden="true">|</span>
  <button type="button" data-lang="en" lang="en" aria-pressed="false">EN</button><span aria-hidden="true">|</span>
  <button type="button" data-lang="ru" lang="ru" aria-pressed="false">RU</button></div>`;

const links = [['benefits', 'nav.benefits'], ['features', 'nav.features'], ['pricing', 'nav.pricing'], ['faq', 'nav.faq']];

const nav = `<header class="nav" data-nav>
  <a class="skip-link" href="#main" data-i18n="a11y.skip"></a>
  <div class="container nav__inner">
    <a class="logo" href="${top}" data-i18n-attr="aria-label:nav.home"><span data-i18n="brand.name"></span></a>
    <nav class="nav__links" data-i18n-attr="aria-label:nav.menu">${links.map(([id, k]) => `<a href="${h(id)}" data-i18n="${k}"></a>`).join('')}</nav>
    <div class="nav__actions">
      ${langSwitch('lang--desktop')}
      <a class="signin" href="client-portal.html" data-i18n="nav.portal"></a>
      <a class="btn btn--ghost nav__contact" href="contact.html">${roll('nav.contact')}</a>
      <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-menu" data-i18n-attr="aria-label:nav.menu"><span></span><span></span></button>
    </div>
  </div>
  <div class="nav__menu" id="nav-menu" aria-hidden="true">
    <div class="nav__menu-inner container">
      ${links.map(([id, k], i) => `<a href="${h(id)}" style="--i:${i}" data-i18n="${k}"></a>`).join('')}
      <a href="client-portal.html" style="--i:4" data-i18n="nav.portal"></a>
      <div class="nav__menu-foot" style="--i:5">${langSwitch('lang--menu')}<a class="btn btn--light" href="contact.html">${roll('nav.contact')}</a></div>
    </div>
  </div>
</header>`;

const social = [['telegram', 'footer.telegram'], ['github', 'footer.github'], ['linkedin', 'footer.linkedin'], ['instagram', 'footer.instagram']];
const footer = `<footer class="footer"><div class="container">
  <div class="footer__grid">
    <div class="footer__brand"><a class="logo" href="${top}"><span data-i18n="brand.name"></span></a><p data-i18n="footer.tagline"></p></div>
    <div class="footer__cols">
      <div><h2 class="footer__h" data-i18n="footer.nav"></h2><ul>${links.map(([id, k]) => `<li><a href="${h(id)}" data-i18n="${k}"></a></li>`).join('')}</ul></div>
      <div><h2 class="footer__h" data-i18n="footer.info"></h2><ul><li><a href="contact.html" data-i18n="footer.contact"></a></li><li><a href="privacy-policy.html" data-i18n="footer.privacy"></a></li><li><a href="terms-of-service.html" data-i18n="footer.terms"></a></li><li><a href="404.html" data-i18n="footer.404"></a></li></ul></div>
      <div><h2 class="footer__h" data-i18n="footer.social"></h2><ul>${social.map(([n, k]) => `<li><a href="#" data-social="${n}" data-i18n="${k}"></a></li>`).join('')}</ul></div>
    </div>
  </div>
  <p class="footer__bottom" data-i18n="footer.copy"></p>
</div></footer>`;

export function mountLayout() {
  document.body.insertAdjacentHTML('afterbegin', sprite + nav);
  const f = document.querySelector('[data-footer]');
  if (f) f.outerHTML = footer; else document.body.insertAdjacentHTML('beforeend', footer);
}
