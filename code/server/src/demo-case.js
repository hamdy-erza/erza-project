'use strict';
/**
 * The demonstration case.
 *
 * One complete story that can be opened in front of people without preparing
 * anything: a patient who booked a visit, a sample that was collected, a
 * complete blood count with its values, and a pathologist's approval, so the
 * patient can sign in and read the result. It is created once, on the first
 * start of a database that does not have it yet, and it is skipped afterwards.
 */
const { all, get, run, transaction } = require('./db');
const { hashPassword } = require('./auth');
const { nextNumber } = require('./http');

const DEMO = {
  phone: '01000000006',
  password: 'Ahmed2026',
  firstName: 'أحمد',
  lastName: 'محمد',
  gender: 'Male',
  dateOfBirth: '1988-03-12',
  testCode: 'CBC'
};

/** A plausible value for one analyte, inside its range most of the time. */
function demoValue(analyte) {
  if (analyte.ref_low == null || analyte.ref_high == null) return analyte.ref_text || 'Negative';
  const low = Number(analyte.ref_low);
  const high = Number(analyte.ref_high);
  const span = high - low || Math.max(1, Math.abs(high) * 0.2);
  const round = (n) => (Math.abs(n) >= 100 ? Math.round(n) : Math.round(n * 10) / 10);
  const roll = Math.random();
  if (roll < 0.12) return String(round(high + span * (0.04 + Math.random() * 0.1)));
  if (roll < 0.24) return String(round(Math.max(0, low - span * (0.04 + Math.random() * 0.08))));
  return String(round(low + span * (0.2 + Math.random() * 0.6)));
}

function flagFor(value, analyte) {
  const num = Number(value);
  if (analyte.ref_low == null || analyte.ref_high == null || Number.isNaN(num)) {
    return String(value).toLowerCase() === String(analyte.ref_text || '').toLowerCase() ? 'N' : 'A';
  }
  if (num > analyte.ref_high) return 'H';
  if (num < analyte.ref_low) return 'L';
  return 'N';
}

const rangeText = (analyte) => (analyte.ref_low == null || analyte.ref_high == null
  ? analyte.ref_text || '-'
  : `${analyte.ref_low} - ${analyte.ref_high}${analyte.unit ? ' ' + analyte.unit : ''}`);

/**
 * Gives one patient a complete, approved case: a website booking, a collected
 * sample, the values of the requested test and the pathologist's approval.
 * Does nothing when the patient already has an approved order.
 */
function createCaseForPatient(patientId, options = {}) {
  const existing = get("SELECT id FROM orders WHERE patient_id = ? AND status = 'verified' LIMIT 1", patientId);
  if (existing) return null;
  const test = get('SELECT * FROM tests WHERE code = ?', options.testCode || DEMO.testCode);
  const doctor = get("SELECT * FROM users WHERE role = 'doctor' ORDER BY id LIMIT 1");
  const technician = get("SELECT * FROM users WHERE role = 'technician' ORDER BY id LIMIT 1");
  const reception = get("SELECT * FROM users WHERE role = 'reception' ORDER BY id LIMIT 1");
  const physician = get('SELECT * FROM doctors ORDER BY id LIMIT 1');
  if (!test || !doctor) return null;
  const patient = get('SELECT * FROM patients WHERE id = ?', patientId);
  if (!patient) return null;

  const collectedAt = new Date(Date.now() - 26 * 3600 * 1000).toISOString();
  const verifiedAt = new Date(Date.now() - 24 * 3600 * 1000).toISOString();

  return transaction(() => {
    run(
      `INSERT INTO registrations (reference, patient_id, full_name, phone, email, requested_test, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      nextNumber('registrations', 'reference', 'REG'), patientId,
      `${patient.first_name} ${patient.last_name}`.trim(), patient.phone, patient.email,
      'صورة دم كاملة', 'حجز من الموقع', collectedAt
    );

    const order = run(
      `INSERT INTO orders (order_no, patient_id, doctor_id, created_by, status, priority, clinical_notes, total_amount, created_at, collected_at, verified_by, verified_at)
       VALUES (?, ?, ?, ?, 'verified', 'Routine', 'متابعة دورية', ?, ?, ?, ?, ?)`,
      nextNumber('orders', 'order_no', 'ORD'), patientId, physician ? physician.id : null,
      doctor.id, test.price, collectedAt, collectedAt, doctor.id, verifiedAt
    );
    const orderId = order.lastInsertRowid;

    const item = run(
      "INSERT INTO order_items (order_id, test_id, price, status) VALUES (?, ?, ?, 'resulted')",
      orderId, test.id, test.price
    );

    run(
      `INSERT INTO samples (accession_no, order_id, sample_type, status, collected_by, collected_at, received_by, received_at)
       VALUES (?, ?, ?, 'completed', ?, ?, ?, ?)`,
      nextNumber('samples', 'accession_no', 'ACC'), orderId, test.sample_type,
      reception ? reception.id : doctor.id, collectedAt, technician ? technician.id : doctor.id, collectedAt
    );

    all('SELECT * FROM analytes WHERE test_id = ? ORDER BY sort_order', test.id).forEach((analyte) => {
      const value = demoValue(analyte);
      run(
        `INSERT INTO results (order_item_id, analyte_id, value, unit, ref_range, flag, comment, entered_by, entered_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
        item.lastInsertRowid, analyte.id, value, analyte.unit || null, rangeText(analyte),
        flagFor(value, analyte), technician ? technician.id : doctor.id, collectedAt
      );
    });

    run(
      `INSERT INTO invoices (invoice_no, order_id, patient_id, total, paid, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'Paid', ?)`,
      nextNumber('invoices', 'invoice_no', 'INV'), orderId, patientId, test.price, test.price, collectedAt
    );

    return orderId;
  });
}

/** Adds the case to an account that already exists, such as one made on the website. */
function ensureCaseForPhone(phone) {
  const user = get("SELECT * FROM users WHERE username = ? AND role = 'patient'", String(phone));
  if (!user || !user.patient_id) return null;
  return createCaseForPatient(user.patient_id);
}

function ensureDemoCase() {
  const existingUser = get("SELECT id FROM users WHERE username = ? AND role = 'patient'", DEMO.phone);
  if (existingUser) {
    ensureCaseForPhone(DEMO.phone);
    return null;
  }

  const created = transaction(() => {
    const patient = run(
      `INSERT INTO patients (mrn, first_name, last_name, gender, date_of_birth, phone, email, address, national_id, blood_type, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
      nextNumber('patients', 'mrn', 'MRN'), DEMO.firstName, DEMO.lastName, DEMO.gender, DEMO.dateOfBirth,
      DEMO.phone, 'ahmed.mohamed@example.com', 'Nasr City, Cairo', 'O+', new Date().toISOString()
    );
    run(
      `INSERT INTO users (username, password_hash, role, full_name, job_title, patient_id, created_at)
       VALUES (?, ?, 'patient', ?, 'Patient', ?, ?)`,
      DEMO.phone, hashPassword(DEMO.password), `${DEMO.firstName} ${DEMO.lastName}`, patient.lastInsertRowid, new Date().toISOString()
    );
    return patient.lastInsertRowid;
  });

  createCaseForPatient(created);
  return { phone: DEMO.phone, patientId: created };
}

module.exports = { ensureDemoCase, ensureCaseForPhone, createCaseForPatient, DEMO };
