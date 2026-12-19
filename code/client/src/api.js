// Thin wrapper around fetch: adds the session token, parses JSON and turns
// error responses into exceptions the pages can display.
const TOKEN_KEY = 'erza_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

export async function api(path, options = {}) {
  const token = getToken();
  const response = await fetch(`/api${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) clearToken();
    throw new ApiError(data.error || 'The request could not be completed.', response.status, data.fields);
  }
  return data;
}

export const money = (value) => `${Number(value || 0).toFixed(2)} EGP`;
/* Dates are written day, month, year and then the time, in that order, in
   both languages: "18 Dec 2026, 18:59". The month name is a word the
   interface dictionary translates, so the shape of the date never changes
   with the language. The invisible isolate marks around the string keep the
   numbers in reading order on an Arabic page, where a plain string of digits
   would otherwise be flipped by the browser. */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

const formatDate = (value, withTime) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  const text = `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
    + (withTime ? `, ${pad(date.getHours())}:${pad(date.getMinutes())}` : '');
  return text;
};

export const dateTime = (value) => (value ? formatDate(value, true) : '-');
export const dateOnly = (value) => (value ? formatDate(value, false) : '-');
export const age = (dob) => {
  if (!dob) return '-';
  const diff = Date.now() - new Date(dob).getTime();
  return `${Math.floor(diff / (365.25 * 24 * 3600 * 1000))} yrs`;
};
