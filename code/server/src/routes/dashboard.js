'use strict';
const express = require('express');
const { all, get } = require('../db');
const { asyncHandler } = require('../http');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

// GET /api/dashboard/summary - the numbers and lists shown on the home screen
router.get('/summary', asyncHandler((req, res) => {
  const today = startOfToday();
  const yesterday = new Date(new Date(today).getTime() - 24 * 3600 * 1000).toISOString();

  const count = (sql, ...params) => get(sql, ...params).n;
  const ordersToday = count('SELECT COUNT(*) AS n FROM orders WHERE created_at >= ?', today);
  const ordersYesterday = count('SELECT COUNT(*) AS n FROM orders WHERE created_at >= ? AND created_at < ?', yesterday, today);

  const kpis = {
    ordersToday,
    ordersYesterday,
    awaitingCollection: count("SELECT COUNT(*) AS n FROM orders WHERE status = 'requested'"),
    inProcess: count("SELECT COUNT(*) AS n FROM orders WHERE status IN ('collected', 'in_process')"),
    awaitingVerification: count("SELECT COUNT(*) AS n FROM orders WHERE status = 'resulted'"),
    verifiedToday: count("SELECT COUNT(*) AS n FROM orders WHERE status = 'verified' AND verified_at >= ?", today),
    revenueToday: get('SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE paid_at >= ?', today).n,
    outstanding: get("SELECT COALESCE(SUM(total - paid), 0) AS n FROM invoices WHERE status != 'Paid'").n,
    urgentOpen: count("SELECT COUNT(*) AS n FROM orders WHERE priority = 'Urgent' AND status NOT IN ('verified', 'cancelled')"),
    patientsTotal: count('SELECT COUNT(*) AS n FROM patients')
  };

  const week = [];
  for (let i = 6; i >= 0; i -= 1) {
    const from = new Date(new Date(today).getTime() - i * 24 * 3600 * 1000).toISOString();
    const to = new Date(new Date(from).getTime() + 24 * 3600 * 1000).toISOString();
    week.push({
      date: from.slice(0, 10),
      orders: count('SELECT COUNT(*) AS n FROM orders WHERE created_at >= ? AND created_at < ?', from, to),
      revenue: get('SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE paid_at >= ? AND paid_at < ?', from, to).n
    });
  }

  const recent = all(
    `SELECT o.id, o.order_no, o.status, o.priority, o.created_at,
            p.first_name || ' ' || p.last_name AS patient_name, p.mrn,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS test_count
       FROM orders o JOIN patients p ON p.id = o.patient_id
      ORDER BY o.created_at DESC LIMIT 8`
  );

  const worklist = all(
    `SELECT o.id, o.order_no, o.status, o.priority, o.created_at,
            p.first_name || ' ' || p.last_name AS patient_name, p.mrn,
            (SELECT GROUP_CONCAT(s.sample_type, ', ') FROM samples s WHERE s.order_id = o.id) AS sample_types
       FROM orders o JOIN patients p ON p.id = o.patient_id
      WHERE o.status IN ('collected', 'in_process', 'resulted')
      ORDER BY CASE o.priority WHEN 'Urgent' THEN 0 ELSE 1 END, o.created_at LIMIT 8`
  );

  res.json({ kpis, week, recentOrders: recent, worklist });
}));

module.exports = router;
