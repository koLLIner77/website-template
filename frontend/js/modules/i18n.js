// UZ (default) / EN / RU. No reload: swaps text from /locales/<lang>.json, persists choice, updates <html lang>, title, meta + Open Graph.
import { $, $$ } from './utils.js';

export const LANGS = ['uz', 'en', 'ru'];
export const DEFAULT_LANG = 'uz';
const STORAGE_KEY = 'kolliner-lang';
const OG_LOCALE = { uz: 'uz_UZ', en: 'en_US', ru: 'ru_RU' };
const cache = {};
let current = DEFAULT_LANG;

export const getLang = () => current;
const stored = () => { try { const v = localStorage.getItem(STORAGE_KEY); return LANGS.includes(v) ? v : null; } catch { return null; } };
const store = (l) => { try { localStorage.setItem(STORAGE_KEY, l); } catch { /* private mode */ } };

async function load(lang) {
  if (!cache[lang]) {
    const res = await fetch(`locales/${lang}.json`);
    if (!res.ok) throw new Error(`Cannot load locales/${lang}.json (${res.status})`);
    cache[lang] = await res.json();
  }
  return cache[lang];
}

const text = (dict, key) => {
  const s = dict[key];
  if (s == null) { console.warn(`[i18n] missing key: ${key}`); return null; }
  return s.replaceAll('{year}', new Date().getFullYear()).replaceAll('{brand}', dict['brand.name'] ?? '');
};

function setMeta(sel, attr, value) { const el = $(sel); if (el && value != null) el.setAttribute(attr, value); }

function applyText(dict, root = document) {
  $$('[data-i18n]', root).forEach((el) => { const s = text(dict, el.dataset.i18n); if (s != null) el.textContent = s; });
  // data-i18n-attr="aria-label:nav.menu; placeholder:form.name"
  $$('[data-i18n-attr]', root).forEach((el) => el.dataset.i18nAttr.split(';').forEach((pair) => {
    const [attr, key] = pair.split(':').map((x) => x.trim()); const s = text(dict, key); if (s != null) el.setAttribute(attr, s);
  }));
}

export const t = (key) => (cache[current] ? text(cache[current], key) : null);
// Re-translate one subtree after its data-i18n keys were changed by script.
export function translate(root) { if (cache[current]) applyText(cache[current], root); }

function apply(dict, lang) {
  document.documentElement.lang = lang;
  applyText(dict);
  const page = document.body.dataset.meta;
  if (page) {
    const title = text(dict, `meta.${page}.title`), desc = text(dict, `meta.${page}.description`);
    if (title) document.title = title;
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:locale"]', 'content', OG_LOCALE[lang]);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', desc);
  }
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.documentElement.classList.add('i18n-ready');
}

export async function setLang(lang, { persist = true } = {}) {
  if (!LANGS.includes(lang)) return;
  const dict = await load(lang);
  current = lang;
  apply(dict, lang);
  if (persist) store(lang);
  document.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang } }));
}

export async function initI18n() {
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });
  try { await setLang(stored() ?? DEFAULT_LANG, { persist: false }); }
  catch (err) { console.error(err); document.documentElement.classList.add('i18n-ready'); }
}
