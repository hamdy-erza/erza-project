'use strict';
const express = require('express');
const { all, get, run, transaction } = require('../db');
const { asyncHandler, validate, audit } = require('../http');
const { requireAuth, requireRole } = require('../auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/billing/summary
router.get('/summary', asyncHandler((req, res) => {
  const totals = get(
    `SELECT COALESCE(SUM(total), 0) AS billed, COALESCE(SUM(paid), 0) AS collected,
            COALESCE(SUM(CASE WHEN status != 'Paid' THEN total - paid ELSE 0 END), 0) AS outstanding
       FROM invoices`
  );
  res.json({
    summary: {
      billed: totals.billed,
      collected: totals.collected,
      outstanding: totals.outstanding,
      unpaid: get("SELECT COUNT(*) AS n FROM invoices WHERE status = 'Unpaid'").n,
      partiallyPaid: get("SELECT COUNT(*) AS n FROM invoices WHERE status = 'Partially Paid'").n
    }
  });
}));

// GET /api/invoices?status=&q=
router.get('/invoices', asyncHandler((req, res) => {
  const status = req.query.status && req.query.status !== 'all' ? req.query.status : null;
  const q = `%${String(req.query.q || '').trim()}%`;
  const rows = all(
    `SELECT i.*, o.order_no, o.status AS order_status,
            p.mrn, p.first_name || ' ' || p.last_name AS patient_name
       FROM invoices i
       JOIN orders o ON o.id = i.order_id
       JOIN patients p ON p.id = i.patient_id
      WHERE (? IS NULL OR i.status = ?)
        AND (? = '%%' OR i.invoice_no LIKE ? OR o.order_no LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ?)
      ORDER BY i.created_at DESC LIMIT 200`,
    status, status, q, q, q, q, q
  );
  res.json({ invoices: rows });
}));

// GET /api/invoices/:id - invoice, payments and order summary
router.get('/invoices/:id', asyncHandler((req, res) => {
  const invoice = get(
    `SELECT i.*, o.order_no, o.status AS order_status, p.mrn,
            p.first_name || ' ' || p.last_name AS patient_name
       FROM invoices i JOIN orders o ON o.id = i.order_id JOIN patients p ON p.id = i.patient_id
      WHERE i.id = ?`,
    req.params.id
  );
  if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });
  const payments = all(
    `SELECT pm.*, u.full_name AS received_by_name FROM payments pm JOIN users u ON u.id = pm.received_by
      WHERE pm.invoice_id = ? ORDER BY pm.paid_at DESC`,
    invoice.id
  );
  const items = all(
    `SELECT t.name, t.code, oi.price FROM order_items oi JOIN tests t ON t.id = oi.test_id WHERE oi.order_id = ?`,
    invoice.order_id
  );
  res.json({ invoice, payments, items });
}));

// POST /api/invoices/:id/payments - record a payment against the invoice
router.post('/invoices/:id/payments', requireRole('reception', 'doctor'), asyncHandler((req, res) => {
  const errors = validate(req.body, {
    amount: { required: true, type: 'number' },
    method: { required: true, oneOf: ['Cash', 'Card', 'Bank Transfer', 'Insurance'] }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const invoice = get('SELECT * FROM invoices WHERE id = ?', req.params.id);
  if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });
  const amount = Number(req.body.amount);
  const balance = Number((invoice.total - invoice.paid).toFixed(2));
  if (amount <= 0) return res.status(422).json({ error: 'The amount must be greater than zero.', fields: { amount: 'Must be greater than zero.' } });
  if (amount > balance + 0.001) {
    return res.status(422).json({ error: `The amount exceeds the outstanding balance of ${balance.toFixed(2)} EGP.`, fields: { amount: 'Exceeds the outstanding balance.' } });
  }

  transaction(() => {
    const now = new Date().toISOString();
    run('INSERT INTO payments (invoice_id, amount, method, reference, received_by, paid_at) VALUES (?, ?, ?, ?, ?, ?)',
      invoice.id, amount, req.body.method, req.body.reference || null, req.user.id, now);
    const paid = Number((invoice.paid + amount).toFixed(2));
    const status = paid >= invoice.total - 0.001 ? 'Paid' : (paid > 0 ? 'Partially Paid' : 'Unpaid');
    run('UPDATE invoices SET paid = ?, status = ? WHERE id = ?', paid, status, invoice.id);
    audit(req.user.id, 'payment.recorded', 'invoice', invoice.id, `${amount.toFixed(2)} EGP via ${req.body.method}`);
  });

  res.status(201).json({ invoice: get('SELECT * FROM invoices WHERE id = ?', invoice.id) });
}));

module.exports = router;
