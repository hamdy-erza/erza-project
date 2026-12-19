'use strict';
/**
 * Public endpoints used by the website.
 *
 * The only thing a visitor can do without an account is ask for a visit. The
 * request creates the patient file the reception desk works from, so the
 * laboratory owner can see every account created on the site in one place.
 */
const express = require('express');
const { get, run } = require('../db');
const { asyncHandler, validate, nextNumber } = require('../http');

const router = express.Router();

// POST /api/public/register - book a visit from the website
router.post('/register', asyncHandler((req, res) => {
  const errors = validate(req.body, {
    name: { required: true, maxLength: 120 },
    phone: { required: true, maxLength: 20 },
    gender: { required: true, oneOf: ['Male', 'Female'] },
    dob: { required: true, maxLength: 10 },
    email: { type: 'email', maxLength: 120 },
    test: { maxLength: 120 },
    note: { maxLength: 300 }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const name = String(req.body.name).trim().replace(/\s+/g, ' ');
  const phone = String(req.body.phone).trim();
  if (name.length < 3) return res.status(422).json({ error: 'Please check the submitted fields.', fields: { name: 'Please enter the full name.' } });
  if (!/^[0-9+\s-]{8,}$/.test(phone)) return res.status(422).json({ error: 'Please check the submitted fields.', fields: { phone: 'Please enter a valid phone number.' } });

  const parts = name.split(' ');
  const firstName = parts[0];
  const lastName = parts.length > 1 ? parts.slice(1).join(' ') : '-';
  const now = new Date().toISOString();
  const mrn = nextNumber('patients', 'mrn', 'MRN');
  const reference = nextNumber('registrations', 'reference', 'REG');

  const patient = run(
    `INSERT INTO patients (mrn, first_name, last_name, gender, date_of_birth, phone, email, address, national_id, blood_type, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?)`,
    mrn, firstName, lastName, req.body.gender, req.body.dob, phone, req.body.email || null, now
  );

  run(
    `INSERT INTO registrations (reference, patient_id, full_name, phone, email, requested_test, note, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    reference, patient.lastInsertRowid, name, phone, req.body.email || null,
    req.body.test || null, req.body.note || null, now
  );

  res.status(201).json({
    reference,
    mrn,
    patient: get('SELECT id, mrn, first_name, last_name, created_at FROM patients WHERE id = ?', patient.lastInsertRowid)
  });
}));

module.exports = router;
