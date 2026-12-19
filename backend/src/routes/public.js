'use strict';
/**
 * Public endpoints used by the website.
 *
 * The only thing a visitor can do without an account is ask for a visit. The
 * request creates the patient file the reception desk works from, so the
 * laboratory owner can see every account created on the site in one place.
 */
const express = require('express');
const { all, get, run, transaction } = require('../db');
const { asyncHandler, validate, nextNumber } = require('../http');
const { hashPassword } = require('../auth');

const router = express.Router();

/** The reference range as one readable string, for the public test pages. */
const withRange = (analyte) => {
  const range = analyte.ref_text
    || (analyte.ref_low !== null && analyte.ref_high !== null
      ? `${analyte.ref_low} - ${analyte.ref_high}`
      : null);
  return { name: analyte.name, unit: analyte.unit, ref_range: range };
};

// POST /api/public/register - book a visit from the website
router.post('/register', asyncHandler((req, res) => {
  const errors = validate(req.body, {
    name: { required: true, maxLength: 120 },
    phone: { required: true, maxLength: 20 },
    gender: { required: true, oneOf: ['Male', 'Female'] },
    dob: { required: true, maxLength: 10 },
    email: { type: 'email', maxLength: 120 },
    test: { maxLength: 120 },
    note: { maxLength: 300 },
    password: { required: true, maxLength: 120 }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const name = String(req.body.name).trim().replace(/\s+/g, ' ');
  const phone = String(req.body.phone || '')
    .replace(/[\u0660-\u0669]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^0-9+]/g, '')
    .replace(/^\+/, '')
    .replace(/^00/, '')
    .replace(/^20(?=\d{10}$)/, '0')
    .replace(/^(1\d{9})$/, '0$1');
  if (name.length < 3) return res.status(422).json({ error: 'Please check the submitted fields.', fields: { name: 'Please enter the full name.' } });
  if (!/^[0-9+\s-]{8,}$/.test(phone)) return res.status(422).json({ error: 'Please check the submitted fields.', fields: { phone: 'Please enter a valid phone number.' } });

  const password = String(req.body.password || '');
  if (password.length < 8) {
    return res.status(422).json({ error: 'Please check the submitted fields.', fields: { password: 'Use at least 8 characters.' } });
  }
  const existing = get("SELECT id FROM users WHERE username = ? AND role = 'patient'", phone);
  if (existing) {
    return res.status(409).json({
      error: 'This phone number already has an account. Sign in to see your visits and results.',
      fields: { phone: 'This number is already registered.' }
    });
  }

  const parts = name.split(' ');
  const firstName = parts[0];
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : '-';
  const now = new Date().toISOString();
  const mrn = nextNumber('patients', 'mrn', 'MRN');
  const reference = nextNumber('registrations', 'reference', 'REG');

  const created = transaction(() => {
    const patient = run(
      `INSERT INTO patients (mrn, first_name, last_name, gender, date_of_birth, phone, email, address, national_id, blood_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?)`,
      mrn, firstName, lastName, req.body.gender, req.body.dob, phone, req.body.email || null, now
    );

    // The account the patient signs in with: the phone number they just gave.
    run(
      `INSERT INTO users (username, password_hash, role, full_name, job_title, patient_id, created_at)
       VALUES (?, ?, 'patient', ?, 'Patient', ?, ?)`,
      phone, hashPassword(password), name, patient.lastInsertRowid, now
    );

    run(
      `INSERT INTO registrations (reference, patient_id, full_name, phone, email, requested_test, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      reference, patient.lastInsertRowid, name, phone, req.body.email || null,
      req.body.test || null, req.body.note || null, now
    );

    return patient.lastInsertRowid;
  });

  res.status(201).json({
    reference,
    mrn,
    patient: get('SELECT id, mrn, first_name, last_name, created_at FROM patients WHERE id = ?', created),
    portal: { username: phone }
  });
}));


// GET /api/public/tests - the public test catalogue, without prices
router.get('/tests', asyncHandler((req, res) => {
  const tests = all(
    `SELECT code, name, category, sample_type, turnaround_hours, description, preparation
       FROM tests WHERE active = 1 ORDER BY category, name`
  ).map((test) => ({
    ...test,
    analytes: all(
      `SELECT name, unit, ref_low, ref_high, ref_text FROM analytes
        WHERE test_id = (SELECT id FROM tests WHERE code = ?) ORDER BY sort_order`, test.code
    ).map(withRange)
  }));
  res.json({ tests });
}));

// GET /api/public/tests/:code - one test with the values it measures
router.get('/tests/:code', asyncHandler((req, res) => {
  const test = get(
    `SELECT code, name, category, sample_type, turnaround_hours, description, preparation
       FROM tests WHERE code = ? AND active = 1`,
    String(req.params.code).toUpperCase()
  );
  if (!test) return res.status(404).json({ error: 'Test not found.' });
  const analytes = all(
    `SELECT a.name, a.unit, a.ref_low, a.ref_high, a.ref_text
       FROM analytes a JOIN tests t ON t.id = a.test_id
      WHERE t.code = ? ORDER BY a.sort_order`,
    test.code
  ).map(withRange);
  res.json({ test: { ...test, analytes } });
}));

module.exports = router;
