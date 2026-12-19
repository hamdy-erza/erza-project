'use strict';
/**
 * Laboratory owner area.
 *
 * The owner sees every account that exists on the site - the people who
 * registered from the website (patient files) and the laboratory staff - and
 * can open any of them. The area has its own sign-in page and is never linked
 * from the public website or from the staff interface.
 */
const express = require('express');
const { all, get } = require('../db');
const { asyncHandler, validate } = require('../http');
const { requireAuth, requireRole, verifyPassword, createSession, destroySession, readToken } = require('../auth');

const router = express.Router();

// POST /api/owner/login - sign in with the owner account
router.post('/login', asyncHandler((req, res) => {
  const errors = validate(req.body, {
    username: { required: true, maxLength: 60 },
    password: { required: true, maxLength: 120 }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const user = get('SELECT * FROM users WHERE username = ? AND role = ?', String(req.body.username).trim().toLowerCase(), 'owner');
  if (!user || !verifyPassword(req.body.password, user.password_hash)) {
    return res.status(401).json({ error: 'Incorrect username or password.' });
  }
  const { token } = createSession(user.id);
  res.json({ token, owner: { name: user.full_name } });
}));

// POST /api/owner/logout
router.post('/logout', asyncHandler((req, res) => {
  destroySession(readToken(req));
  res.status(204).end();
}));

router.use(requireAuth, requireRole('owner'));

// GET /api/owner/accounts - every account on the site, newest first
router.get('/accounts', asyncHandler((req, res) => {
  const patients = all(
    `SELECT p.id, p.mrn, p.first_name, p.last_name, p.phone, p.email, p.created_at,
            (SELECT r.requested_test FROM registrations r WHERE r.patient_id = p.id ORDER BY r.created_at DESC LIMIT 1) AS requested_test,
            (SELECT COUNT(*) FROM orders o WHERE o.patient_id = p.id) AS order_count
       FROM patients p ORDER BY p.created_at DESC`
  ).map((row) => ({
    id: `patient-${row.id}`,
    kind: 'patient',
    name: `${row.first_name} ${row.last_name}`.trim(),
    label: row.mrn,
    phone: row.phone,
    email: row.email,
    created_at: row.created_at,
    mrn: row.mrn,
    requested_test: row.requested_test,
    order_count: row.order_count
  }));

  const staff = all(
    `SELECT id, username, full_name, job_title, role, created_at
       FROM users WHERE role NOT IN ('owner', 'patient') ORDER BY created_at DESC`
  ).map((row) => ({
    id: `staff-${row.id}`,
    kind: 'staff',
    name: row.full_name,
    label: row.job_title,
    phone: null,
    email: null,
    created_at: row.created_at,
    username: row.username
  }));

  const accounts = [...patients, ...staff].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  res.json({
    accounts,
    counts: { total: accounts.length, patients: patients.length, staff: staff.length }
  });
}));

// GET /api/owner/accounts/:id - one account, opened from the list
router.get('/accounts/:id', asyncHandler((req, res) => {
  const [kind, rawId] = String(req.params.id).split('-');
  const id = Number(rawId);
  if (!id) return res.status(404).json({ error: 'Account not found.' });

  if (kind === 'patient') {
    const patient = get('SELECT * FROM patients WHERE id = ?', id);
    if (!patient) return res.status(404).json({ error: 'Account not found.' });
    const registration = get('SELECT * FROM registrations WHERE patient_id = ? ORDER BY created_at DESC LIMIT 1', id);
    const orders = get('SELECT COUNT(*) AS count FROM orders WHERE patient_id = ?', id);
    return res.json({
      account: {
        id: `patient-${patient.id}`,
        kind: 'patient',
        name: `${patient.first_name} ${patient.last_name}`.trim(),
        label: patient.mrn,
        phone: patient.phone,
        email: patient.email,
        created_at: patient.created_at,
        mrn: patient.mrn,
        gender: patient.gender,
        date_of_birth: patient.date_of_birth,
        blood_type: patient.blood_type,
        address: patient.address,
        requested_test: registration ? registration.requested_test : null,
        note: registration ? registration.note : null,
        order_count: orders ? orders.count : 0
      }
    });
  }

  if (kind === 'staff') {
    const user = get('SELECT * FROM users WHERE id = ? AND role <> ?', id, 'owner');
    if (!user) return res.status(404).json({ error: 'Account not found.' });
    return res.json({
      account: {
        id: `staff-${user.id}`,
        kind: 'staff',
        name: user.full_name,
        label: user.job_title,
        phone: null,
        email: null,
        created_at: user.created_at,
        username: user.username,
        role: user.role
      }
    });
  }

  res.status(404).json({ error: 'Account not found.' });
}));

module.exports = router;
