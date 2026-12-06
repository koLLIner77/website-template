import { API_BASE } from '../config.js';

export class ApiError extends Error {
  constructor(status, detail) { super(detail?.message || detail?.code || 'API error'); this.status = status; this.detail = detail || {}; }
  get code() { return this.detail.code || 'invalid'; }
  get fieldErrors() { return this.detail.errors || []; }
}

// JSON fetch with the httpOnly session cookie. Backend errors look like { detail: { code, message, errors? } }.
export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(API_BASE + path, { method, credentials: 'include', headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new ApiError(0, { code: 'network' }); }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) throw new ApiError(res.status, data?.detail);
  return data;
}
