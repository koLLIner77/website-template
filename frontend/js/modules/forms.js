import { $, $$ } from './utils.js';
import { api, ApiError } from './api.js';
import { getLang } from './i18n.js';
import { rules, validate, clearErrors, setError, setStatus, showApiError, setBusy } from './formkit.js';

// Contact form: client validation → POST /api/contact → success panel or field-level errors.
export function initForms() {
  const form = $('form[data-form="contact"]'); if (!form) return;
  const success = $('[data-success]'), again = $('[data-again]');
  const schema = { name: rules.min(2), email: rules.optionalEmail, telegram: rules.telegram, project_type: rules.any, budget: rules.any, message: rules.min(10) };
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); clearErrors(form);
    const ok = validate(form, schema);
    const has = form.elements.email.value.trim() || form.elements.telegram.value.trim();
    if (ok && !has) { setError(form, 'email', 'contact_required'); form.elements.telegram.setAttribute('aria-invalid', 'true'); form.elements.email.focus(); return; }
    if (!ok) return;
    setBusy(form, true); setStatus(form, 'form.sending', 'ok');
    try {
      await api('/api/contact', { method: 'POST', body: { ...Object.fromEntries(new FormData(form)), lang: getLang() } });
      form.hidden = true; success.hidden = false; success.focus(); form.reset(); setStatus(form, '');
    } catch (err) { showApiError(form, err instanceof ApiError ? err : new ApiError(0, { code: 'network' })); }
    finally { setBusy(form, false); }
  });
  again?.addEventListener('click', () => { success.hidden = true; form.hidden = false; $('input', form).focus(); });
}
