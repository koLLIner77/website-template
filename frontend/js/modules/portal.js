import { $, $$ } from './utils.js';
import { api, ApiError } from './api.js';
import { getLang, t, translate } from './i18n.js';
import { rules, validate, clearErrors, showApiError, setBusy } from './formkit.js';

// Client portal: sign-in / sign-up tabs, then a dashboard fed by /api/portal/*.
let data = null, user = null;
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const i18nEl = (tag, cls, key) => { const n = el(tag, cls); n.dataset.i18n = key; return n; };

export function initPortal() {
  const root = $('[data-portal]'); if (!root) return;
  const auth = $('[data-portal-auth]', root), dash = $('[data-portal-dash]', root), head = $('[data-portal-head]', root);
  const show = (which) => { auth.hidden = which !== 'auth'; dash.hidden = which !== 'dash'; head.hidden = which !== 'auth'; };

  // tabs
  const tabs = $$('[role=tab]', auth), panels = $$('[role=tabpanel]', auth);
  const select = (name, focus) => tabs.forEach((tab, i) => {
    const on = tab.dataset.tab === name; tab.setAttribute('aria-selected', String(on)); tab.tabIndex = on ? 0 : -1; panels[i].hidden = !on; if (on && focus) tab.focus();
  });
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab.dataset.tab));
    tab.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length].dataset.tab, true); });
  });

  const submit = (form, schema, call) => form.addEventListener('submit', async (e) => {
    e.preventDefault(); clearErrors(form);
    if (!validate(form, schema)) return;
    setBusy(form, true);
    try { user = await call(Object.fromEntries(new FormData(form))); form.reset(); await openDashboard(); }
    catch (err) { showApiError(form, err instanceof ApiError ? err : new ApiError(0, { code: 'network' })); }
    finally { setBusy(form, false); }
  });
  submit($('form[data-form="login"]', root), { email: rules.email, password: rules.required }, (b) => api('/api/auth/login', { method: 'POST', body: b }));
  submit($('form[data-form="register"]', root), { name: rules.min(2), email: rules.email, password: rules.password }, (b) => api('/api/auth/register', { method: 'POST', body: b }));

  async function openDashboard() {
    show('dash'); $('[data-dash-hello]', dash).textContent = t('portal.hello')?.replace('{name}', user.name) ?? user.name;
    const status = $('[data-dash-status]', dash); status.textContent = t('portal.loading');
    try {
      const [p, f, m] = await Promise.all(['projects', 'files', 'messages'].map((x) => api(`/api/portal/${x}`)));
      data = { projects: p.items, files: f.items, messages: m.items }; status.textContent = ''; render(dash);
    } catch (err) {
      if (err.status === 401) { user = null; show('auth'); return; }
      status.textContent = t('portal.loadError');
    }
  }

  $('[data-logout]', dash).addEventListener('click', async () => { try { await api('/api/auth/logout', { method: 'POST' }); } catch { /* cookie expires anyway */ } user = data = null; show('auth'); select('login'); });
  document.addEventListener('i18n:change', () => { if (user && data) { $('[data-dash-hello]', dash).textContent = t('portal.hello').replace('{name}', user.name); render(dash); } });

  (async () => { try { user = await api('/api/auth/me'); await openDashboard(); } catch { show('auth'); } })();
}

function render(dash) {
  const lang = getLang(), date = (iso) => new Intl.DateTimeFormat(lang === 'uz' ? 'uz-Latn' : lang, { dateStyle: 'medium' }).format(new Date(iso));
  const size = (kb) => (kb >= 1024 ? `${(kb / 1024).toFixed(1)} ${t('portal.mb')}` : `${kb} ${t('portal.kb')}`);
  const fill = (sel, items, build) => { const box = $(sel, dash); box.replaceChildren(...(items.length ? items.map(build) : [i18nEl('p', 'text-sm text-muted', 'portal.empty')])); translate(box); };

  fill('[data-dash-projects]', data.projects, (p) => {
    const c = el('article', 'pcard card'), top = el('div', 'pcard__top');
    const badge = i18nEl('span', `badge badge--${p.status}`, `portal.status.${p.status}`); top.append(el('h3', 'h4', p.title), badge);
    const bar = el('div', 'progress'); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', p.progress); bar.setAttribute('aria-label', `${t('portal.progress')}: ${p.title}`);
    const barFill = el('span'); barFill.style.width = `${p.progress}%`; bar.append(barFill);
    const meta = el('p', 'text-sm text-muted', `${t('portal.due')}: ${date(p.due)} · ${p.progress}%`);
    c.append(top, bar, meta); return c;
  });
  fill('[data-dash-files]', data.files, (f) => { const li = el('li', 'frow'); li.append(el('span', 'frow__name', f.name), el('span', 'text-sm text-muted', `${size(f.size_kb)} · ${date(f.uploaded)}`)); return li; });
  fill('[data-dash-messages]', data.messages, (m) => { const li = el('li', 'msg'), who = el('div', 'msg__who'); who.append(el('strong', '', m.from), el('time', 'text-sm text-muted', date(m.sent))); li.append(who, el('p', 'text-sm', m.text)); return li; });
}
