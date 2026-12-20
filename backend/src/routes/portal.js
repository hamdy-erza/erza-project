'use strict';
/**
 * Patient portal.
 *
 * A person who registers on the website gets an account of their own: the phone
 * number they registered with, and a password they choose on the form. Once
 * signed in they see their own visits and their own released results, and
 * nothing else. Staff and the laboratory owner sign in elsewhere.
 */
const express = require('express');
const { all, get } = require('../db');
const { asyncHandler, validate } = require('../http');
const { requireAuth, requireRole, verifyPassword, createSession, destroySession, readToken } = require('../auth');

const router = express.Router();

/**
 * Phone numbers arrive the way people type them: with spaces, with the country
 * code, or with Arabic-Indic digits on an Arabic keyboard. They are all reduced
 * to the eleven-digit local form the account was created with.
 */
const normalisePhone = (value) => {
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  let digits = String(value || '')
    .replace(/[\u0660-\u0669]/g, (d) => String(arabic.indexOf(d)))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(persian.indexOf(d)))
    .replace(/[^0-9+]/g, '');
  if (digits.startsWith('+')) digits = digits.slice(1);
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('20') && digits.length === 12) digits = '0' + digits.slice(2);
  if (digits.length === 10 && digits.startsWith('1')) digits = '0' + digits;
  return digits;
};

// POST /api/portal/login - the patient signs in with the phone number used at registration
router.post('/login', asyncHandler((req, res) => {
  const errors = validate(req.body, {
    phone: { required: true, maxLength: 20 },
    password: { required: true, maxLength: 120 }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const phone = normalisePhone(req.body.phone);
  const user = get("SELECT * FROM users WHERE username = ? AND role = 'patient'", phone);
  if (!user || !verifyPassword(req.body.password, user.password_hash)) {
    return res.status(401).json({
      error: 'Incorrect phone number or password. Use the mobile number you registered with, for example 01xxxxxxxxx.'
    });
  }
  const { token } = createSession(user.id);
  res.json({ token, patient: { name: user.full_name } });
}));

router.use(requireAuth, requireRole('patient'));

// POST /api/portal/logout
router.post('/logout', asyncHandler((req, res) => {
  destroySession(readToken(req));
  res.status(204).end();
}));

// GET /api/portal/me - the patient, the visits they booked and their orders
router.get('/me', asyncHandler((req, res) => {
  const patient = get('SELECT * FROM patients WHERE id = ?', req.user.patient_id);
  if (!patient) return res.status(404).json({ error: 'Patient record not found.' });

  const bookings = all(
    `SELECT reference, requested_test, note, created_at
       FROM registrations WHERE patient_id = ? ORDER BY created_at DESC`,
    patient.id
  );

  const orders = all(
    `SELECT o.id, o.order_no, o.status, o.created_at, o.total_amount,
            (SELECT GROUP_CONCAT(t.name, ', ') FROM order_items oi JOIN tests t ON t.id = oi.test_id
              WHERE oi.order_id = o.id) AS tests,
            (SELECT GROUP_CONCAT(t.code, ',') FROM order_items oi JOIN tests t ON t.id = oi.test_id
              WHERE oi.order_id = o.id) AS test_codes
       FROM orders o WHERE o.patient_id = ? ORDER BY o.created_at DESC`,
    patient.id
  );

  res.json({
    patient: {
      mrn: patient.mrn,
      name: `${patient.first_name} ${patient.last_name}`.trim(),
      phone: patient.phone,
      email: patient.email,
      gender: patient.gender,
      date_of_birth: patient.date_of_birth
    },
    bookings,
    orders: orders.map((order) => ({
      id: order.id,
      order_no: order.order_no,
      status: order.status,
      created_at: order.created_at,
      tests: order.tests,
      test_codes: order.test_codes ? order.test_codes.split(',') : [],
      total_amount: order.total_amount,
      released: order.status === 'verified'
    }))
  });
}));

// GET /api/portal/orders/:id - one of the patient's own orders, with the result
// values once the report has been released
router.get('/orders/:id', asyncHandler((req, res) => {
  const order = get(
    `SELECT o.*, p.mrn, p.first_name, p.last_name, p.gender, p.date_of_birth,
            d.full_name AS doctor_name, d.specialty AS doctor_specialty, v.full_name AS verified_by_name
       FROM orders o
       JOIN patients p ON p.id = o.patient_id
       LEFT JOIN doctors d ON d.id = o.doctor_id
       LEFT JOIN users v ON v.id = o.verified_by
      WHERE o.id = ? AND o.patient_id = ?`,
    req.params.id, req.user.patient_id
  );
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.status !== 'verified') {
    return res.status(409).json({ error: 'The results of this order are not released yet.' });
  }

  const items = all(
    `SELECT oi.id, t.code AS test_code, t.name AS test_name, t.sample_type
       FROM order_items oi JOIN tests t ON t.id = oi.test_id
      WHERE oi.order_id = ? ORDER BY oi.id`,
    order.id
  ).map((item) => ({
    ...item,
    accession_no: (get(
      'SELECT accession_no FROM samples WHERE order_id = ? AND sample_type = ? ORDER BY id LIMIT 1',
      order.id, item.sample_type
    ) || {}).accession_no || null,
    results: all(
      `SELECT r.value, r.flag, r.comment, a.name AS name, a.unit AS unit,
              a.ref_text, a.ref_low, a.ref_high
         FROM results r JOIN analytes a ON a.id = r.analyte_id
        WHERE r.order_item_id = ? ORDER BY a.sort_order`,
      item.id
    ).map((row) => ({
      value: row.value,
      flag: row.flag,
      comment: row.comment,
      name: row.name,
      unit: row.unit,
      ref_range: row.ref_text
        || (row.ref_low !== null && row.ref_high !== null ? `${row.ref_low} - ${row.ref_high}` : null)
    }))
  }));

  res.json({
    order: {
      id: order.id,
      order_no: order.order_no,
      status: order.status,
      created_at: order.created_at,
      verified_at: order.verified_at,
      collected_at: order.collected_at,
      verified_by: order.verified_by_name,
      doctor_name: order.doctor_name,
      doctor_specialty: order.doctor_specialty,
      patient_name: `${order.first_name} ${order.last_name}`.trim(),
      mrn: order.mrn,
      gender: order.gender,
      date_of_birth: order.date_of_birth
    },
    items
  });
}));

module.exports = router;
