'use strict';
/** Small helpers shared by the API routes. */
const { all, get } = require('./db');

/** Wrap an async route handler so rejected promises reach the error handler. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Collect missing/invalid fields and answer 422 with a field map. */
function validate(body, rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, rule]) => {
    const value = body ? body[field] : undefined;
    if (rule.required && (value === undefined || value === null || value === '')) {
      errors[field] = 'This field is required.';
      return;
    }
    if (value === undefined || value === null || value === '') return;
    if (rule.type === 'number' && Number.isNaN(Number(value))) errors[field] = 'Must be a number.';
    if (rule.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(value))) errors[field] = 'Must be a valid email address.';
    if (rule.oneOf && !rule.oneOf.includes(value)) errors[field] = `Must be one of: ${rule.oneOf.join(', ')}.`;
    if (rule.maxLength && String(value).length > rule.maxLength) errors[field] = `Must be at most ${rule.maxLength} characters.`;
  });
  return Object.keys(errors).length ? errors : null;
}

const pad = (n, len = 4) => String(n).padStart(len, '0');

/** Next sequential business identifier, e.g. ORD-2026-0029. */
function nextNumber(table, column, prefix) {
  const year = new Date().getFullYear();
  const row = get(`SELECT ${column} AS code FROM ${table} WHERE ${column} LIKE ? ORDER BY id DESC LIMIT 1`, `${prefix}-${year}-%`);
  const last = row ? Number(String(row.code).split('-').pop()) : 0;
  return `${prefix}-${year}-${pad(last + 1)}`;
}

function audit(userId, action, entity, entityId, details) {
  const { run } = require('./db');
  run('INSERT INTO audit_log (user_id, action, entity, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    userId, action, entity, String(entityId ?? ''), details || null, new Date().toISOString());
}

module.exports = { asyncHandler, validate, nextNumber, pad, audit, all, get };
