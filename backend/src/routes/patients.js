'use strict';
const express = require('express');
const { all, get, run } = require('../db');
const { asyncHandler, validate, nextNumber, audit } = require('../http');
const { requireAuth, requireRole } = require('../auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/patients?q=&limit=
router.get('/', asyncHandler((req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const limit = Math.min(Number(req.query.limit) || 50, 200);
  const rows = all(
    `SELECT p.*,
            (SELECT COUNT(*) FROM orders o WHERE o.patient_id = p.id) AS order_count,
            (SELECT MAX(o.created_at) FROM orders o WHERE o.patient_id = p.id) AS last_visit
       FROM patients p
      WHERE ? = '%%' OR p.mrn LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ? OR p.phone LIKE ?
      ORDER BY p.created_at DESC LIMIT ?`,
    q, q, q, q, q, limit
  );
  res.json({ patients: rows });
}));

// POST /api/patients - register a new patient
router.post('/', requireRole('reception', 'doctor'), asyncHandler((req, res) => {
  const errors = validate(req.body, {
    first_name: { required: true, maxLength: 60 },
    last_name: { required: true, maxLength: 60 },
    gender: { required: true, oneOf: ['Male', 'Female'] },
    date_of_birth: { required: true, maxLength: 10 },
    phone: { maxLength: 20 },
    email: { type: 'email', maxLength: 120 }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const mrn = nextNumber('patients', 'mrn', 'MRN');
  const { lastInsertRowid } = run(
    `INSERT INTO patients (mrn, first_name, last_name, gender, date_of_birth, phone, email, address, national_id, blood_type, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    mrn, req.body.first_name.trim(), req.body.last_name.trim(), req.body.gender, req.body.date_of_birth,
    req.body.phone || null, req.body.email || null, req.body.address || null, req.body.national_id || null,
    req.body.blood_type || null, new Date().toISOString()
  );
  audit(req.user.id, 'patient.created', 'patient', lastInsertRowid, `${mrn} registered`);
  res.status(201).json({ patient: get('SELECT * FROM patients WHERE id = ?', lastInsertRowid) });
}));

// GET /api/patients/:id - profile plus visit history
router.get('/:id', asyncHandler((req, res) => {
  const patient = get('SELECT * FROM patients WHERE id = ?', req.params.id);
  if (!patient) return res.status(404).json({ error: 'Patient not found.' });
  const orders = all(
    `SELECT o.id, o.order_no, o.status, o.created_at, o.total_amount, d.full_name AS doctor_name,
            (SELECT GROUP_CONCAT(t.name, ', ') FROM order_items oi JOIN tests t ON t.id = oi.test_id WHERE oi.order_id = o.id) AS tests
       FROM orders o LEFT JOIN doctors d ON d.id = o.doctor_id
      WHERE o.patient_id = ? ORDER BY o.created_at DESC`,
    req.params.id
  );
  res.json({ patient, orders });
}));

module.exports = router;
