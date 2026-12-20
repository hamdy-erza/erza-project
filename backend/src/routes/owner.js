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

/* ============================================================
   The owner dashboard
   ------------------------------------------------------------
   One screen for everything that happens behind the counter: the
   queue of today's visits, a running feed of every action, the money
   taken, what each member of staff did, and the catalogue the lab
   offers. Every figure is read from the live tables.
   ============================================================ */

// The laboratory works on Cairo time, so "today" is the Cairo day even when
// the server clock sits in another zone.
const TZ = 'Africa/Cairo';

function tzOffsetMs(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ, hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).formatToParts(date).reduce((acc, part) => { acc[part.type] = part.value; return acc; }, {});
  const asUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour) % 24, Number(parts.minute), Number(parts.second)
  );
  return asUtc - date.getTime();
}

function startOfToday() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now)
    .reduce((acc, part) => { acc[part.type] = part.value; return acc; }, {});
  const midnightUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  return new Date(midnightUtc - tzOffsetMs(now)).toISOString();
}

const hoursBefore = (iso, hours) => new Date(new Date(iso).getTime() - hours * 3600 * 1000).toISOString();

// GET /api/owner/dashboard - the whole picture, refreshed by the page as it runs
router.get('/dashboard', asyncHandler((req, res) => {
  const today = startOfToday();
  const feedFrom = hoursBefore(today, 30); // the feed keeps yesterday's tail so it is never empty at dawn

  const staff = all("SELECT id, full_name, role, job_title FROM users WHERE role NOT IN ('owner', 'patient')");
  const staffName = new Map(staff.map((row) => [row.id, row.full_name]));

  /* ---------- the queue ---------- */
  // Every visit booked on the day takes a queue number in the order it was
  // booked, so the number a patient is told at reception is the one they see
  // here. When nothing has been booked yet today the screen keeps the last
  // working day on it instead of an empty card, and says which day it is.
  const visitSql = (from, to) => all(
    `SELECT o.id, o.order_no, o.created_at, o.status, o.priority,
            p.first_name || ' ' || p.last_name AS patient_name, p.mrn, p.phone,
            (SELECT GROUP_CONCAT(t.name, ' + ')
               FROM order_items oi JOIN tests t ON t.id = oi.test_id
              WHERE oi.order_id = o.id) AS tests
       FROM orders o JOIN patients p ON p.id = o.patient_id
      WHERE o.created_at >= ? AND o.created_at < ? AND o.status <> 'cancelled'
      ORDER BY o.created_at`,
    from, to
  );

  let day = today;
  let visits = visitSql(today, hoursBefore(today, -24));
  if (visits.length === 0) {
    const last = get("SELECT MAX(created_at) AS at FROM orders WHERE status <> 'cancelled'");
    if (last && last.at) {
      const lastDay = new Date(new Date(last.at).setHours(0, 0, 0, 0));
      const from = new Date(lastDay.getTime() - tzOffsetMs(lastDay)).toISOString();
      const to = hoursBefore(from, -24);
      const older = visitSql(from, to);
      if (older.length) {
        visits = older;
        day = from;
      }
    }
  }

  const queue = visits.map((visit, index) => ({
    id: visit.id,
    number: index + 1,
    ahead: index,
    order_no: visit.order_no,
    time: visit.created_at,
    patient_name: visit.patient_name,
    mrn: visit.mrn,
    phone: visit.phone,
    tests: visit.tests,
    status: visit.status,
    priority: visit.priority
  }));

  // The number being served is the earliest visit still on the bench; when the
  // bench is empty it is the last one that was finished.
  const bench = queue.filter((row) => ['collected', 'in_process', 'resulted'].includes(row.status));
  const finished = queue.filter((row) => row.status === 'verified');
  const serving = bench[0] || (finished.length ? finished[finished.length - 1] : null);

  /* ---------- what is happening right now ---------- */
  const events = [];

  all('SELECT full_name, reference, requested_test, created_at FROM registrations WHERE created_at >= ? ORDER BY created_at DESC LIMIT 25', feedFrom)
    .forEach((row) => events.push({
      at: row.created_at,
      kind: 'registered',
      title: 'تسجيل مريض من الموقع',
      detail: [row.full_name, row.requested_test].filter(Boolean).join(' · '),
      ref: row.reference
    }));

  all(
    `SELECT o.order_no, o.created_at, p.first_name || ' ' || p.last_name AS patient_name, u.full_name AS by_name
       FROM orders o JOIN patients p ON p.id = o.patient_id JOIN users u ON u.id = o.created_by
      WHERE o.created_at >= ? ORDER BY o.created_at DESC LIMIT 25`,
    feedFrom
  ).forEach((row) => events.push({
    at: row.created_at,
    kind: 'booked',
    title: 'حجز زيارة وتسجيل طلب',
    detail: row.patient_name,
    by: row.by_name,
    ref: row.order_no
  }));

  all(
    `SELECT s.accession_no, s.sample_type, s.collected_at, u.full_name AS by_name,
            p.first_name || ' ' || p.last_name AS patient_name
       FROM samples s
       JOIN orders o ON o.id = s.order_id
       JOIN patients p ON p.id = o.patient_id
       LEFT JOIN users u ON u.id = s.collected_by
      WHERE s.collected_at IS NOT NULL AND s.collected_at >= ?
      ORDER BY s.collected_at DESC LIMIT 25`,
    feedFrom
  ).forEach((row) => events.push({
    at: row.collected_at,
    kind: 'collected',
    title: 'سحب عينة',
    detail: `${row.patient_name} · ${row.sample_type}`,
    by: row.by_name,
    ref: row.accession_no
  }));

  all(
    `SELECT MIN(r.entered_at) AS at, u.full_name AS by_name, t.name AS test_name,
            p.first_name || ' ' || p.last_name AS patient_name, COUNT(*) AS values_count
       FROM results r
       JOIN order_items oi ON oi.id = r.order_item_id
       JOIN orders o ON o.id = oi.order_id
       JOIN patients p ON p.id = o.patient_id
       JOIN tests t ON t.id = oi.test_id
       JOIN users u ON u.id = r.entered_by
      WHERE r.entered_at >= ?
      GROUP BY r.order_item_id, r.entered_by
      ORDER BY at DESC LIMIT 25`,
    feedFrom
  ).forEach((row) => events.push({
    at: row.at,
    kind: 'resulted',
    title: 'إدخال نتائج',
    detail: `${row.patient_name} · ${row.test_name} (${row.values_count} قيمة)`,
    by: row.by_name
  }));

  all(
    `SELECT o.order_no, o.verified_at, p.first_name || ' ' || p.last_name AS patient_name, u.full_name AS by_name
       FROM orders o JOIN patients p ON p.id = o.patient_id LEFT JOIN users u ON u.id = o.verified_by
      WHERE o.verified_at IS NOT NULL AND o.verified_at >= ?
      ORDER BY o.verified_at DESC LIMIT 25`,
    feedFrom
  ).forEach((row) => events.push({
    at: row.verified_at,
    kind: 'released',
    title: 'إصدار تقرير',
    detail: row.patient_name,
    by: row.by_name,
    ref: row.order_no
  }));

  all(
    `SELECT pm.amount, pm.method, pm.paid_at, i.invoice_no, u.full_name AS by_name,
            p.first_name || ' ' || p.last_name AS patient_name
       FROM payments pm
       JOIN invoices i ON i.id = pm.invoice_id
       JOIN patients p ON p.id = i.patient_id
       LEFT JOIN users u ON u.id = pm.received_by
      WHERE pm.paid_at >= ?
      ORDER BY pm.paid_at DESC LIMIT 25`,
    feedFrom
  ).forEach((row) => events.push({
    at: row.paid_at,
    kind: 'paid',
    title: 'تسجيل دفعة',
    detail: `${row.patient_name} · ${row.amount.toFixed(2)} ج.م (${row.method})`,
    by: row.by_name,
    ref: row.invoice_no
  }));

  const activity = events
    .filter((event) => event.at)
    .sort((a, b) => String(b.at).localeCompare(String(a.at)))
    .slice(0, 40);

  /* ---------- the money ---------- */
  const sum = (sql, ...params) => get(sql, ...params).n;
  const week = hoursBefore(today, 24 * 6);
  const month = hoursBefore(today, 24 * 29);
  const revenue = {
    today: sum('SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE paid_at >= ?', today),
    week: sum('SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE paid_at >= ?', week),
    month: sum('SELECT COALESCE(SUM(amount), 0) AS n FROM payments WHERE paid_at >= ?', month),
    paymentsToday: sum('SELECT COUNT(*) AS n FROM payments WHERE paid_at >= ?', today),
    outstanding: sum("SELECT COALESCE(SUM(total - paid), 0) AS n FROM invoices WHERE status <> 'Paid'"),
    invoicedToday: sum('SELECT COALESCE(SUM(total), 0) AS n FROM invoices WHERE created_at >= ?', today)
  };

  /* ---------- what each member of staff did ---------- */
  const staffActivity = staff.map((member) => {
    const orders = get('SELECT COUNT(*) AS n, MAX(created_at) AS last FROM orders WHERE created_by = ?', member.id);
    const samples = get('SELECT COUNT(*) AS n, MAX(collected_at) AS last FROM samples WHERE collected_by = ?', member.id);
    const results = get('SELECT COUNT(*) AS n, MAX(entered_at) AS last FROM results WHERE entered_by = ?', member.id);
    const reports = get('SELECT COUNT(*) AS n, MAX(verified_at) AS last FROM orders WHERE verified_by = ?', member.id);
    const payments = get('SELECT COUNT(*) AS n, MAX(paid_at) AS last FROM payments WHERE received_by = ?', member.id);
    const todayCounts = get(
      `SELECT
         (SELECT COUNT(*) FROM orders WHERE created_by = ? AND created_at >= ?) AS orders,
         (SELECT COUNT(*) FROM samples WHERE collected_by = ? AND collected_at >= ?) AS samples,
         (SELECT COUNT(*) FROM results WHERE entered_by = ? AND entered_at >= ?) AS results,
         (SELECT COUNT(*) FROM orders WHERE verified_by = ? AND verified_at >= ?) AS reports,
         (SELECT COUNT(*) FROM payments WHERE received_by = ? AND paid_at >= ?) AS payments`,
      member.id, today, member.id, today, member.id, today, member.id, today, member.id, today
    );
    const lastAt = [orders.last, samples.last, results.last, reports.last, payments.last]
      .filter(Boolean).sort().pop() || null;
    return {
      name: member.full_name,
      role: member.role,
      job_title: member.job_title,
      today: {
        orders: todayCounts.orders,
        samples: todayCounts.samples,
        results: todayCounts.results,
        reports: todayCounts.reports,
        payments: todayCounts.payments
      },
      total: {
        orders: orders.n,
        samples: samples.n,
        results: results.n,
        reports: reports.n,
        payments: payments.n
      },
      last_at: lastAt
    };
  }).sort((a, b) => String(b.last_at || '').localeCompare(String(a.last_at || '')));

  /* ---------- the catalogue ---------- */
  const categories = all(
    `SELECT category, COUNT(*) AS tests,
            (SELECT COUNT(*) FROM analytes a JOIN tests t2 ON t2.id = a.test_id
              WHERE t2.category = t.category AND t2.active = 1) AS analytes
       FROM tests t WHERE active = 1 GROUP BY category ORDER BY tests DESC`
  );
  const catalogue = {
    tests: sum('SELECT COUNT(*) AS n FROM tests WHERE active = 1'),
    analytes: sum('SELECT COUNT(*) AS n FROM analytes'),
    categories
  };

  res.json({
    generated_at: new Date().toISOString(),
    today,
    queue: {
      day,
      isToday: day === today,
      visits: queue,
      serving: serving ? { number: serving.number, patient_name: serving.patient_name, status: serving.status } : null,
      waiting: queue.filter((row) => row.status === 'requested').length,
      onBench: bench.length,
      done: finished.length
    },
    activity,
    revenue,
    staff: staffActivity,
    catalogue
  });
}));

module.exports = router;
