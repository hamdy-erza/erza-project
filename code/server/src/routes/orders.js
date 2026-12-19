'use strict';
const express = require('express');
const { all, get, run, transaction } = require('../db');
const { asyncHandler, validate, nextNumber, audit } = require('../http');
const { requireAuth, requireRole } = require('../auth');

const router = express.Router();
router.use(requireAuth);

const LAB = {
  name: 'ERZA Clinical Laboratory',
  address: '18 El Nasr Street, Nasr City, Cairo, Egypt',
  phone: '+20 2 2261 4400',
  email: 'reports@erza-eg.com'
};

/** Full order record used by the detail page and the printed report. */
function loadOrder(id) {
  const order = get(
    `SELECT o.*, p.mrn, p.first_name, p.last_name, p.gender, p.date_of_birth, p.phone AS patient_phone,
            p.address AS patient_address, d.full_name AS doctor_name, d.specialty AS doctor_specialty,
            d.clinic AS doctor_clinic, u.full_name AS created_by_name, v.full_name AS verified_by_name,
            i.id AS invoice_id, i.invoice_no, i.total AS invoice_total, i.paid AS invoice_paid, i.status AS invoice_status
       FROM orders o
       JOIN patients p ON p.id = o.patient_id
       LEFT JOIN doctors d ON d.id = o.doctor_id
       LEFT JOIN users u ON u.id = o.created_by
       LEFT JOIN users v ON v.id = o.verified_by
       LEFT JOIN invoices i ON i.order_id = o.id
      WHERE o.id = ?`,
    id
  );
  if (!order) return null;

  const items = all(
    `SELECT oi.*, t.code AS test_code, t.name AS test_name, t.category, t.sample_type, t.turnaround_hours
       FROM order_items oi JOIN tests t ON t.id = oi.test_id
      WHERE oi.order_id = ? ORDER BY oi.id`,
    id
  ).map((item) => ({
    ...item,
    analytes: all('SELECT * FROM analytes WHERE test_id = ? ORDER BY sort_order', item.test_id),
    analyte_ids: all('SELECT id FROM analytes WHERE test_id = ? ORDER BY sort_order', item.test_id).map((a) => a.id),
    results: all(
      `SELECT r.*, a.name AS analyte_name, a.unit AS analyte_unit, a.ref_text
         FROM results r JOIN analytes a ON a.id = r.analyte_id
        WHERE r.order_item_id = ? ORDER BY a.sort_order`,
      item.id
    )
  }));

  const samples = all('SELECT * FROM samples WHERE order_id = ? ORDER BY id', id);
  return { order, items, samples };
}

// GET /api/orders?status=&q=&limit=
router.get('/', asyncHandler((req, res) => {
  const status = req.query.status && req.query.status !== 'all' ? req.query.status : null;
  const q = `%${String(req.query.q || '').trim()}%`;
  const limit = Math.min(Number(req.query.limit) || 100, 300);
  const rows = all(
    `SELECT o.id, o.order_no, o.status, o.priority, o.created_at, o.total_amount,
            p.mrn, p.first_name || ' ' || p.last_name AS patient_name, p.gender,
            d.full_name AS doctor_name,
            (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS test_count,
            i.status AS invoice_status
       FROM orders o
       JOIN patients p ON p.id = o.patient_id
       LEFT JOIN doctors d ON d.id = o.doctor_id
       LEFT JOIN invoices i ON i.order_id = o.id
      WHERE (? IS NULL OR o.status = ?)
        AND (? = '%%' OR o.order_no LIKE ? OR p.mrn LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ?)
      ORDER BY o.created_at DESC LIMIT ?`,
    status, status, q, q, q, q, q, limit
  );
  res.json({ orders: rows });
}));

// POST /api/orders - the doctor (or reception on the doctor's behalf) requests tests
router.post('/', requireRole('doctor', 'reception'), asyncHandler((req, res) => {
  const errors = validate(req.body, {
    patient_id: { required: true, type: 'number' },
    test_ids: { required: true }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });
  const testIds = Array.isArray(req.body.test_ids) ? req.body.test_ids.map(Number) : [];
  if (!testIds.length) return res.status(422).json({ error: 'Select at least one test.', fields: { test_ids: 'Select at least one test.' } });
  const patient = get('SELECT * FROM patients WHERE id = ?', Number(req.body.patient_id));
  if (!patient) return res.status(404).json({ error: 'Patient not found.' });

  const tests = all(`SELECT * FROM tests WHERE id IN (${testIds.map(() => '?').join(',')})`, ...testIds);
  if (tests.length !== testIds.length) return res.status(422).json({ error: 'One or more selected tests do not exist.' });

  const total = tests.reduce((sum, t) => sum + t.price, 0);
  const orderNo = nextNumber('orders', 'order_no', 'ORD');
  const createdAt = new Date().toISOString();

  const orderId = transaction(() => {
    const { lastInsertRowid } = run(
      `INSERT INTO orders (order_no, patient_id, doctor_id, created_by, status, priority, clinical_notes, total_amount, created_at)
       VALUES (?, ?, ?, ?, 'requested', ?, ?, ?, ?)`,
      orderNo, patient.id, req.body.doctor_id ? Number(req.body.doctor_id) : null, req.user.id,
      req.body.priority === 'Urgent' ? 'Urgent' : 'Routine', req.body.clinical_notes || null, total, createdAt
    );
    tests.forEach((t) => {
      run('INSERT INTO order_items (order_id, test_id, price, status) VALUES (?, ?, ?, \'pending\')', lastInsertRowid, t.id, t.price);
    });
    // One sample record per distinct specimen type; collection happens at reception.
    [...new Set(tests.map((t) => t.sample_type))].forEach((type, i) => {
      run('INSERT INTO samples (accession_no, order_id, sample_type, status) VALUES (?, ?, ?, \'pending\')',
        nextNumber('samples', 'accession_no', 'ACC'), lastInsertRowid, type);
    });
    run('INSERT INTO invoices (invoice_no, order_id, patient_id, total, paid, status, created_at) VALUES (?, ?, ?, ?, 0, \'Unpaid\', ?)',
      nextNumber('invoices', 'invoice_no', 'INV'), lastInsertRowid, patient.id, total, createdAt);
    audit(req.user.id, 'order.created', 'order', lastInsertRowid, `Order ${orderNo} created`);
    return lastInsertRowid;
  });

  res.status(201).json(loadOrder(orderId));
}));

// GET /api/orders/:id
router.get('/:id', asyncHandler((req, res) => {
  const data = loadOrder(req.params.id);
  if (!data) return res.status(404).json({ error: 'Order not found.' });
  res.json(data);
}));

// POST /api/orders/:id/collect - reception registers the sample and labels the tube
router.post('/:id/collect', requireRole('reception', 'technician'), asyncHandler((req, res) => {
  const order = get('SELECT * FROM orders WHERE id = ?', req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.status !== 'requested') return res.status(409).json({ error: 'This order is not waiting for sample collection.' });

  const now = new Date().toISOString();
  transaction(() => {
    run("UPDATE orders SET status = 'collected', collected_at = ? WHERE id = ?", now, order.id);
    run("UPDATE samples SET status = 'collected', collected_by = ?, collected_at = ? WHERE order_id = ? AND status = 'pending'",
      req.user.id, now, order.id);
    audit(req.user.id, 'sample.collected', 'order', order.id, `Samples collected for ${order.order_no}`);
  });
  res.json(loadOrder(order.id));
}));

// POST /api/orders/:id/receive - the technician accepts the specimens into the lab
router.post('/:id/receive', requireRole('technician', 'doctor'), asyncHandler((req, res) => {
  const order = get('SELECT * FROM orders WHERE id = ?', req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.status !== 'collected') return res.status(409).json({ error: 'This order has no collected sample to receive.' });

  const now = new Date().toISOString();
  transaction(() => {
    run("UPDATE orders SET status = 'in_process' WHERE id = ?", order.id);
    run("UPDATE samples SET status = 'in_process', received_by = ?, received_at = ? WHERE order_id = ? AND status = 'collected'",
      req.user.id, now, order.id);
    audit(req.user.id, 'sample.received', 'order', order.id, `Samples received for ${order.order_no}`);
  });
  res.json(loadOrder(order.id));
}));

// POST /api/orders/:id/results - the technician enters the measured values
// body: { items: [{ item_id, values: [{ analyte_id, value, comment }] }] }
router.post('/:id/results', requireRole('technician'), asyncHandler((req, res) => {
  const order = get('SELECT * FROM orders WHERE id = ?', req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (!['collected', 'in_process'].includes(order.status)) {
    return res.status(409).json({ error: 'Results can only be entered for samples that are in the laboratory.' });
  }
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (!items.length) return res.status(422).json({ error: 'No results were submitted.' });

  const now = new Date().toISOString();
  transaction(() => {
    items.forEach((submitted) => {
      const item = get('SELECT * FROM order_items WHERE id = ? AND order_id = ?', Number(submitted.item_id), order.id);
      if (!item) return;
      (submitted.values || []).forEach((entry) => {
        const analyte = get('SELECT * FROM analytes WHERE id = ? AND test_id = ?', Number(entry.analyte_id), item.test_id);
        if (!analyte || entry.value === undefined || entry.value === '') return;
        const value = String(entry.value).trim();
        const flag = computeFlag(value, analyte);
        const existing = get('SELECT id FROM results WHERE order_item_id = ? AND analyte_id = ?', item.id, analyte.id);
        if (existing) {
          run('UPDATE results SET value = ?, flag = ?, comment = ?, entered_by = ?, entered_at = ? WHERE id = ?',
            value, flag, entry.comment || null, req.user.id, now, existing.id);
        } else {
          run(`INSERT INTO results (order_item_id, analyte_id, value, unit, ref_range, flag, comment, entered_by, entered_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            item.id, analyte.id, value, analyte.unit || null, rangeText(analyte), flag, entry.comment || null, req.user.id, now);
        }
      });
      const complete = all(
        `SELECT a.id FROM analytes a WHERE a.test_id = ?
          AND NOT EXISTS (SELECT 1 FROM results r WHERE r.order_item_id = ? AND r.analyte_id = a.id)`,
        item.test_id, item.id
      );
      if (!complete.length) {
        run("UPDATE order_items SET status = 'resulted', result_entered_by = ?, result_entered_at = ? WHERE id = ?",
          req.user.id, now, item.id);
      }
    });

    const pending = get("SELECT COUNT(*) AS n FROM order_items WHERE order_id = ? AND status = 'pending'", order.id).n;
    if (pending === 0) {
      run("UPDATE orders SET status = 'resulted' WHERE id = ?", order.id);
      run("UPDATE samples SET status = 'completed' WHERE order_id = ?", order.id);
    } else {
      run("UPDATE orders SET status = 'in_process' WHERE id = ? AND status = 'collected'", order.id);
    }
    audit(req.user.id, 'results.entered', 'order', order.id, `Results saved for ${order.order_no}`);
  });
  res.json(loadOrder(order.id));
}));

// POST /api/orders/:id/verify - the pathologist signs the results off
router.post('/:id/verify', requireRole('doctor'), asyncHandler((req, res) => {
  const order = get('SELECT * FROM orders WHERE id = ?', req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (order.status !== 'resulted') return res.status(409).json({ error: 'Only orders with complete results can be verified.' });
  const now = new Date().toISOString();
  run("UPDATE orders SET status = 'verified', verified_by = ?, verified_at = ? WHERE id = ?", req.user.id, now, order.id);
  audit(req.user.id, 'results.verified', 'order', order.id, `Report released for ${order.order_no}`);
  res.json(loadOrder(order.id));
}));

// GET /api/orders/:id/report - data for the printable patient report
router.get('/:id/report', asyncHandler((req, res) => {
  const data = loadOrder(req.params.id);
  if (!data) return res.status(404).json({ error: 'Order not found.' });
  if (data.order.status !== 'verified') return res.status(409).json({ error: 'The report is released only after the results are verified.' });
  res.json({
    lab: LAB,
    order: data.order,
    patient: {
      mrn: data.order.mrn,
      name: `${data.order.first_name} ${data.order.last_name}`,
      gender: data.order.gender,
      date_of_birth: data.order.date_of_birth,
      phone: data.order.patient_phone,
      address: data.order.patient_address
    },
    items: data.items.map((item) => ({
      test_code: item.test_code,
      test_name: item.test_name,
      category: item.category,
      sample_type: item.sample_type,
      accession_no: (data.samples.find((s) => s.sample_type === item.sample_type) || {}).accession_no || null,
      results: item.results.map((r) => ({
        name: r.analyte_name,
        value: r.value,
        unit: r.analyte_unit,
        ref_range: r.ref_range,
        flag: r.flag,
        comment: r.comment
      }))
    })),
    verifiedBy: data.order.verified_by_name,
    verifiedAt: data.order.verified_at
  });
}));

function rangeText(analyte) {
  if (analyte.ref_low == null || analyte.ref_high == null) return analyte.ref_text || '-';
  return `${analyte.ref_low} - ${analyte.ref_high}${analyte.unit ? ' ' + analyte.unit : ''}`;
}

function computeFlag(value, analyte) {
  const num = Number(value);
  if (analyte.ref_low == null || analyte.ref_high == null || Number.isNaN(num)) {
    const normal = String(analyte.ref_text || '').toLowerCase();
    return value.toLowerCase() === normal ? 'N' : 'A';
  }
  if (num > analyte.ref_high) return 'H';
  if (num < analyte.ref_low) return 'L';
  return 'N';
}

module.exports = { router, LAB };
