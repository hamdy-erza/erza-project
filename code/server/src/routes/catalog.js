'use strict';
const express = require('express');
const { all, get, run } = require('../db');
const { asyncHandler, validate } = require('../http');
const { requireAuth, requireRole } = require('../auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/catalog/tests - test menu with its analytes and reference ranges
router.get('/tests', asyncHandler((req, res) => {
  const tests = all('SELECT * FROM tests WHERE active = 1 ORDER BY category, name');
  const analytes = all('SELECT * FROM analytes ORDER BY sort_order');
  res.json({ tests: tests.map((t) => ({ ...t, analytes: analytes.filter((a) => a.test_id === t.id) })) });
}));

// POST /api/catalog/tests - add a test to the menu (lab director only)
router.post('/tests', requireRole('doctor'), asyncHandler((req, res) => {
  const errors = validate(req.body, {
    code: { required: true, maxLength: 12 },
    name: { required: true, maxLength: 120 },
    category: { required: true, maxLength: 60 },
    sample_type: { required: true, maxLength: 40 },
    price: { required: true, type: 'number' }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });
  if (get('SELECT id FROM tests WHERE code = ?', String(req.body.code).toUpperCase())) {
    return res.status(409).json({ error: 'A test with this code already exists.' });
  }
  const { lastInsertRowid } = run(
    `INSERT INTO tests (code, name, category, sample_type, price, turnaround_hours, description, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    String(req.body.code).toUpperCase(), req.body.name, req.body.category, req.body.sample_type,
    Number(req.body.price), Number(req.body.turnaround_hours) || 24, req.body.description || null
  );
  res.status(201).json({ test: get('SELECT * FROM tests WHERE id = ?', lastInsertRowid) });
}));

// GET /api/catalog/doctors - referring physicians
router.get('/doctors', asyncHandler((req, res) => {
  res.json({ doctors: all('SELECT * FROM doctors WHERE active = 1 ORDER BY full_name') });
}));

// GET /api/catalog/users - staff accounts (lab director only)
router.get('/users', requireRole('doctor'), asyncHandler((req, res) => {
  res.json({ users: all('SELECT id, username, role, full_name, job_title, created_at FROM users ORDER BY role, full_name') });
}));

module.exports = router;
