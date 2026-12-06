import { $, $$ } from './utils.js';
import { t } from './i18n.js';
// Small helpers shared by the contact and portal forms. Errors are stored as codes and rendered through
// the locale files (form.err.<code>), so they re-translate when the language changes.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TELEGRAM = /^@?[A-Za-z][A-Za-z0-9_]{4,31}$/;

export const rules = {
  required: (v) => (v ? '' : 'required'),
  email: (v) => (!v ? 'required' : EMAIL.test(v) ? '' : 'invalid_email'),
  optionalEmail: (v) => (!v || EMAIL.test(v) ? '' : 'invalid_email'),
  telegram: (v) => (!v || TELEGRAM.test(v) ? '' : 'invalid_telegram'),
  min: (n) => (v) => (!v ? 'required' : v.length < n ? 'too_short' : ''),
  password: (v) => (!v ? 'required' : v.length < 8 || !/[A-Za-z]/.test(v) || !/\d/.test(v) ? 'weak_password' : ''),
  any: (v) => (v ? '' : 'required'),
};

export function setError(form, name, code) {
  const input = form.elements[name]; if (!input) return;
  const field = input.closest('.field'); if (!field) return;   // e.g. the honeypot input
  let err = $('.field__err', field);
  if (!err) { err = document.createElement('span'); err.className = 'field__err'; err.id = `${form.dataset.form}-${name}-err`; field.append(err); }
  err.dataset.code = code || ''; err.textContent = code ? t(`form.err.${code}`) : '';
  input.setAttribute('aria-invalid', String(!!code));
  const ids = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); ids.add(err.id);
  input.setAttribute('aria-describedby', [...ids].join(' '));
}

export function clearErrors(form) { [...form.elements].forEach((el) => el.name && setError(form, el.name, '')); setStatus(form, ''); }

// schema: { fieldName: rule }. Returns true when valid; focuses the first invalid field.
export function validate(form, schema) {
  let first = null;
  for (const [name, rule] of Object.entries(schema)) {
    const code = rule((form.elements[name]?.value || '').trim()); setError(form, name, code);
    if (code && !first) first = form.elements[name];
  }
  first?.focus();
  return !first;
}

export function setStatus(form, code, kind = 'error') {
  const el = $('[data-form-status]', form); if (!el) return;
  el.dataset.code = code || ''; el.dataset.kind = kind; el.textContent = code ? t(kind === 'error' ? `form.err.${code}` : code) : '';
}

// Map an ApiError onto the form (field errors from a 422, or one form-level message).
export function showApiError(form, err) {
  if (err.status === 422 && err.fieldErrors.length) {
    let first = null;
    for (const { field, code } of err.fieldErrors) {
      if (field === '_form') { setError(form, 'email', code); if (form.elements.telegram) setError(form, 'telegram', code); first ??= form.elements.email; }
      else if (form.elements[field]) { setError(form, field, code); first ??= form.elements[field]; }
    }
    first?.focus(); setStatus(form, 'validation_error'); return;
  }
  setStatus(form, err.code in { rate_limited: 1, email_taken: 1, invalid_credentials: 1, network: 1, not_authenticated: 1 } ? err.code : 'network');
}

export function setBusy(form, busy) {
  form.setAttribute('aria-busy', String(busy));
  $$('button[type=submit]', form).forEach((b) => { b.disabled = busy; });
}

// Re-render stored error codes when the language changes.
document.addEventListener('i18n:change', () => {
  $$('[data-code]').forEach((el) => { const c = el.dataset.code; if (c) el.textContent = t(el.dataset.kind === 'ok' ? c : `form.err.${c}`); });
});
