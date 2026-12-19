'use strict';
const express = require('express');
const { all, get } = require('../db');
const { asyncHandler } = require('../http');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/lab/samples - the specimen worklist, grouped by sample status
router.get('/samples', asyncHandler((req, res) => {
  const status = req.query.status && req.query.status !== 'all' ? req.query.status : null;
  const rows = all(
    `SELECT s.*, o.order_no, o.status AS order_status, o.priority,
            p.mrn, p.first_name || ' ' || p.last_name AS patient_name,
            (SELECT GROUP_CONCAT(t.name, ', ')
               FROM order_items oi JOIN tests t ON t.id = oi.test_id
              WHERE oi.order_id = s.order_id AND t.sample_type = s.sample_type) AS tests
       FROM samples s
       JOIN orders o ON o.id = s.order_id
       JOIN patients p ON p.id = o.patient_id
      WHERE (? IS NULL OR s.status = ?)
      ORDER BY CASE o.priority WHEN 'Urgent' THEN 0 ELSE 1 END, s.collected_at DESC, s.id DESC LIMIT 200`,
    status, status
  );
  res.json({ samples: rows });
}));

// GET /api/lab/worklist - orders the technician can work on right now
router.get('/worklist', asyncHandler((req, res) => {
  const rows = all(
    `SELECT o.id, o.order_no, o.status, o.priority, o.collected_at,
            p.first_name || ' ' || p.last_name AS patient_name, p.mrn, p.gender, p.date_of_birth,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS test_count,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id AND oi.status = 'resulted') AS resulted_count
       FROM orders o JOIN patients p ON p.id = o.patient_id
      WHERE o.status IN ('collected', 'in_process')
      ORDER BY CASE o.priority WHEN 'Urgent' THEN 0 ELSE 1 END, o.collected_at LIMIT 100`
  );
  res.json({ worklist: rows });
}));

// GET /api/reports - released (verified) reports
router.get('/reports', asyncHandler((req, res) => {
  const q = `%${String(req.query.q || '').trim()}%`;
  const rows = all(
    `SELECT o.id, o.order_no, o.verified_at, o.created_at,
            p.mrn, p.first_name || ' ' || p.last_name AS patient_name,
            d.full_name AS doctor_name, u.full_name AS verified_by_name,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS test_count
       FROM orders o
       JOIN patients p ON p.id = o.patient_id
       LEFT JOIN doctors d ON d.id = o.doctor_id
       LEFT JOIN users u ON u.id = o.verified_by
      WHERE o.status = 'verified'
        AND (? = '%%' OR o.order_no LIKE ? OR p.mrn LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ?)
      ORDER BY o.verified_at DESC LIMIT 200`,
    q, q, q, q, q
  );
  res.json({ reports: rows });
}));

module.exports = router;
