'use strict';
/**
 * Demo data generator.
 *
 * The application calls `seedIfEmpty()` on boot, so a fresh deployment (or a
 * free-tier restart with an empty disk) always comes up with a realistic set of
 * patients, orders, samples, results and payments.
 */
const { all, get, run, transaction, isEmpty } = require('./db');
const { hashPassword } = require('./auth');

// Deterministic pseudo-random generator so every fresh database looks the same.
let state = 20260119;
const rnd = () => {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
};
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const int = (min, max) => min + Math.floor(rnd() * (max - min + 1));

const iso = (date) => date.toISOString();
const daysAgo = (days, hour = 9, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d;
};
const pad = (n, len = 4) => String(n).padStart(len, '0');

const USERS = [
  ['reception', 'reception123', 'reception', 'Nourhan Adel', 'Receptionist'],
  ['lab', 'lab123', 'technician', 'Karim Fathy', 'Senior Lab Technician'],
  ['doctor', 'doctor123', 'doctor', 'Dr. Hala Mansour', 'Consultant Clinical Pathologist'],
  ['owner', 'owner2026', 'owner', 'Lab Owner', 'Laboratory Owner']
];

const DOCTORS = [
  ['Dr. Sherif Kamal', 'Internal Medicine', '01001234567', 's.kamal@alsalam-clinic.com', 'Al Salam Clinic, Nasr City'],
  ['Dr. Mona Adel', 'Endocrinology', '01009876543', 'm.adel@diabetes-care-eg.com', 'Diabetes & Endocrine Care Centre, Mohandessin'],
  ['Dr. Wael Ibrahim', 'Cardiology', '01112345678', 'w.ibrahim@nile-cardio.com', 'Nile Cardiology Centre, Dokki'],
  ['Dr. Rania Hamed', 'Pediatrics', '01223456789', 'r.hamed@kids-first-eg.com', 'Kids First Polyclinic, Maadi'],
  ['Dr. Khaled Sultan', 'Family Medicine', '01234567890', 'k.sultan@family-health-eg.com', 'Family Health Practice, Heliopolis'],
  ['Dr. Yara Nabil', 'Dermatology', '01123456780', 'y.nabil@skin-clinic-eg.com', 'Cairo Skin Clinic, Zamalek']
];

// code, name, category, sample type, price, turnaround (h), description, analytes
const TESTS = [
  ['CBC', 'Complete Blood Count', 'Hematology', 'Whole Blood', 120, 4,
    'Full blood picture with differential count.',
    [['Hemoglobin', 'g/dL', 12, 17], ['White Blood Cells', '10^3/uL', 4, 11], ['Platelets', '10^3/uL', 150, 450],
     ['Hematocrit', '%', 36, 50], ['MCV', 'fL', 80, 100]]],
  ['ESR', 'Erythrocyte Sedimentation Rate', 'Hematology', 'Whole Blood', 60, 4,
    'Non-specific marker of inflammation.',
    [['ESR (1 hour)', 'mm/hr', 0, 15]]],
  ['FBS', 'Fasting Blood Glucose', 'Biochemistry', 'Serum', 60, 3,
    'Glucose after an 8 hour fast.',
    [['Fasting Glucose', 'mg/dL', 70, 100]]],
  ['HBA1C', 'Glycated Hemoglobin (HbA1c)', 'Biochemistry', 'Whole Blood', 220, 24,
    'Average blood glucose over the last 3 months.',
    [['HbA1c', '%', 4.0, 5.6]]],
  ['LIPID', 'Lipid Profile', 'Biochemistry', 'Serum', 200, 24,
    'Cardiovascular risk panel.',
    [['Total Cholesterol', 'mg/dL', 125, 200], ['LDL Cholesterol', 'mg/dL', 50, 130],
     ['HDL Cholesterol', 'mg/dL', 40, 60], ['Triglycerides', 'mg/dL', 50, 150]]],
  ['LFT', 'Liver Function Test', 'Biochemistry', 'Serum', 240, 24,
    'Hepatic enzymes and proteins.',
    [['ALT', 'U/L', 7, 56], ['AST', 'U/L', 10, 40], ['ALP', 'U/L', 44, 147],
     ['Total Bilirubin', 'mg/dL', 0.1, 1.2], ['Albumin', 'g/dL', 3.5, 5.0]]],
  ['KFT', 'Kidney Function Test', 'Biochemistry', 'Serum', 220, 24,
    'Renal profile including creatinine and urea.',
    [['Creatinine', 'mg/dL', 0.6, 1.3], ['Urea', 'mg/dL', 15, 45], ['Uric Acid', 'mg/dL', 3.5, 7.2]]],
  ['ELEC', 'Serum Electrolytes', 'Biochemistry', 'Serum', 180, 12,
    'Sodium, potassium and chloride.',
    [['Sodium', 'mmol/L', 135, 145], ['Potassium', 'mmol/L', 3.5, 5.1], ['Chloride', 'mmol/L', 98, 107]]],
  ['TSH', 'Thyroid Stimulating Hormone', 'Endocrinology', 'Serum', 250, 24,
    'First line thyroid function screen.',
    [['TSH', 'mIU/L', 0.4, 4.0]]],
  ['FT4', 'Free Thyroxine (FT4)', 'Endocrinology', 'Serum', 260, 24,
    'Free T4 fraction.',
    [['Free T4', 'ng/dL', 0.8, 1.8]]],
  ['VITD', 'Vitamin D (25-OH)', 'Endocrinology', 'Serum', 400, 48,
    '25-hydroxy vitamin D.',
    [['Vitamin D', 'ng/mL', 30, 100]]],
  ['B12', 'Vitamin B12', 'Endocrinology', 'Serum', 350, 48,
    'Cobalamin level.',
    [['Vitamin B12', 'pg/mL', 200, 900]]],
  ['CRP', 'C-Reactive Protein', 'Serology', 'Serum', 150, 6,
    'Acute phase inflammatory marker.',
    [['CRP', 'mg/L', 0, 5]]],
  ['URINE', 'Urine Analysis', 'Clinical Pathology', 'Urine', 90, 4,
    'Complete urine examination.',
    [['Colour', null, null, null, 'Yellow'], ['Specific Gravity', null, 1.005, 1.030],
     ['pH', null, 4.5, 8.0], ['Protein', null, null, null, 'Negative'],
     ['Glucose', null, null, null, 'Negative'], ['Blood', null, null, null, 'Negative'],
     ['Leukocytes', null, null, null, 'Negative']]],
  ['STOOL', 'Stool Analysis', 'Clinical Pathology', 'Stool', 100, 6,
    'Macroscopic and microscopic stool examination.',
    [['Appearance', null, null, null, 'Formed'], ['Occult Blood', null, null, null, 'Negative'],
     ['Parasites', null, null, null, 'Not seen']]],
  ['CULT', 'Urine Culture & Sensitivity', 'Microbiology', 'Urine', 300, 72,
    'Culture with antibiotic sensitivity when positive.',
    [['Organism', null, null, null, 'No growth after 48 hours']]]
];

const PATIENTS = [
  ['Ahmed Mostafa Kamel', 'Male', '1985-03-12', '01001234567', 'ahmed.mostafa@example.com', '14 El Nasr Street, Nasr City, Cairo', '28503120101234', 'O+'],
  ['Mariam Hassan El-Sayed', 'Female', '1992-07-24', '01009876543', 'mariam.hassan@example.com', '7 Makram Ebeid Street, Nasr City, Cairo', '29207240101235', 'A+'],
  ['Youssef Ibrahim', 'Male', '1978-11-02', '01112345678', 'youssef.ibrahim@example.com', '22 Gamaet El Dowal, Mohandessin, Giza', '27811020101236', 'B+'],
  ['Nada Abdelrahman', 'Female', '1998-01-19', '01223456789', 'nada.abdelrahman@example.com', '5 El Merghany Street, Heliopolis, Cairo', '29801190101237', 'AB+'],
  ['Omar Khaled', 'Male', '1969-05-30', '01234567890', 'omar.khaled@example.com', '31 El Batal Ahmed Abdel Aziz, Mohandessin, Giza', '26905300101238', 'O-'],
  ['Salma Fathy', 'Female', '2001-09-08', '01011112222', 'salma.fathy@example.com', '9 Road 9, Maadi, Cairo', '20109080101239', 'A-'],
  ['Mahmoud Adel', 'Male', '1990-12-15', '01022223333', 'mahmoud.adel@example.com', '18 Abbas El Akkad Street, Nasr City, Cairo', '29012150101240', 'B-'],
  ['Hana Tarek', 'Female', '1995-04-03', '01033334444', 'hana.tarek@example.com', '3 El Thawra Street, Heliopolis, Cairo', '29504030101241', 'O+'],
  ['Karim Nabil', 'Male', '2015-08-21', '01044445555', 'karim.nabil@example.com', '11 Street 233, Maadi, Cairo', '21508210101242', 'A+'],
  ['Fatma Samir', 'Female', '1958-02-14', '01055556666', 'fatma.samir@example.com', '6 El Azhar Street, Downtown, Cairo', '25802140101243', 'AB-'],
  ['Ali Hussein', 'Male', '1982-06-27', '01066667777', 'ali.hussein@example.com', '27 El Horreya Road, Heliopolis, Cairo', '28206270101244', 'O+'],
  ['Reem Ashraf', 'Female', '2000-10-11', '01077778888', 'reem.ashraf@example.com', '2 Ahmed Orabi Street, Mohandessin, Giza', '20010110101245', 'B+'],
  ['Mohamed Zaki', 'Male', '1974-01-05', '01088889999', 'mohamed.zaki@example.com', '40 El Nasr Road, Nasr City, Cairo', '27401050101246', 'A+'],
  ['Aya Walid', 'Female', '1993-03-29', '01099990000', 'aya.walid@example.com', '15 Street 26, Maadi, Cairo', '29303290101247', 'O-'],
  ['Tarek Mansour', 'Male', '1965-09-17', '01111112222', 'tarek.mansour@example.com', '8 El Sabaa Street, Mohandessin, Giza', '26509170101248', 'B+'],
  ['Dalia Fouad', 'Female', '1988-07-07', '01122223333', 'dalia.fouad@example.com', '19 Mostafa El Nahas Street, Nasr City, Cairo', '28807070101249', 'AB+'],
  ['Hassan Alaa', 'Male', '2012-11-23', '01133334444', 'hassan.alaa@example.com', '12 El Nasr Street, Heliopolis, Cairo', '21211230101250', 'O+'],
  ['Nour El-Din Sherif', 'Male', '1997-02-18', '01144445555', 'nour.sherif@example.com', '33 Tahrir Street, Dokki, Giza', '29702180101251', 'A-']
];

/** Build a plausible result value for one analyte. */
function makeValue(analyte) {
  if (analyte.ref_low == null || analyte.ref_high == null) {
    const normal = analyte.ref_text || 'Negative';
    const abnormal = { Negative: 'Trace', 'Not seen': 'Seen', 'No growth after 48 hours': 'E. coli > 100,000 CFU/mL' };
    return rnd() < 0.8 ? normal : (abnormal[normal] || normal);
  }
  const span = analyte.ref_high - analyte.ref_low;
  const r = rnd();
  let value;
  if (r < 0.18) value = analyte.ref_high + span * (0.08 + rnd() * 0.35);       // high
  else if (r < 0.28) value = Math.max(analyte.ref_low - span * (0.1 + rnd() * 0.3), 0.01); // low
  else value = analyte.ref_low + span * (0.15 + rnd() * 0.7);                  // normal
  const decimals = span < 5 ? 2 : (span < 50 ? 1 : 0);
  return value.toFixed(decimals);
}

function flagFor(value, analyte) {
  const num = Number(value);
  if (analyte.ref_low == null || analyte.ref_high == null || Number.isNaN(num)) {
    const normal = (analyte.ref_text || '').toLowerCase();
    return String(value).toLowerCase() === normal ? 'N' : 'A';
  }
  if (num > analyte.ref_high) return 'H';
  if (num < analyte.ref_low) return 'L';
  return 'N';
}

function refRangeText(analyte) {
  if (analyte.ref_low == null || analyte.ref_high == null) return analyte.ref_text || '-';
  const unit = analyte.unit ? ` ${analyte.unit}` : '';
  return `${analyte.ref_low} - ${analyte.ref_high}${unit}`;
}

// Order plan: [days ago, hour, status, paid state]
const ORDER_PLAN = [
  [0, 8, 'requested', 'Unpaid'],
  [0, 9, 'collected', 'Paid'],
  [0, 10, 'in_process', 'Paid'],
  [0, 11, 'in_process', 'Unpaid'],
  [0, 12, 'resulted', 'Partially Paid'],
  [1, 9, 'resulted', 'Paid'],
  [1, 10, 'verified', 'Paid'],
  [1, 13, 'verified', 'Paid'],
  [2, 8, 'verified', 'Paid'],
  [2, 11, 'verified', 'Paid'],
  [2, 15, 'verified', 'Partially Paid'],
  [3, 9, 'verified', 'Paid'],
  [3, 12, 'verified', 'Paid'],
  [3, 16, 'verified', 'Paid'],
  [4, 8, 'verified', 'Paid'],
  [4, 10, 'verified', 'Paid'],
  [5, 9, 'verified', 'Paid'],
  [5, 14, 'verified', 'Paid'],
  [6, 10, 'verified', 'Paid'],
  [6, 12, 'verified', 'Paid'],
  [7, 9, 'verified', 'Paid'],
  [7, 11, 'verified', 'Paid'],
  [8, 9, 'verified', 'Paid'],
  [9, 10, 'verified', 'Paid'],
  [10, 9, 'verified', 'Paid'],
  [11, 13, 'verified', 'Paid'],
  [12, 9, 'verified', 'Paid'],
  [13, 10, 'verified', 'Paid']
];

function seed() {
  return transaction(() => {
    const now = iso(new Date());

    // Users
    USERS.forEach(([username, password, role, name, title]) => {
      run('INSERT INTO users (username, password_hash, role, full_name, job_title, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        username, hashPassword(password), role, name, title, now);
    });
    const receptionId = get("SELECT id FROM users WHERE username = 'reception'").id;
    const techId = get("SELECT id FROM users WHERE username = 'lab'").id;
    const doctorId = get("SELECT id FROM users WHERE username = 'doctor'").id;

    // Referring doctors
    DOCTORS.forEach(([name, spec, phone, email, clinic]) => {
      run('INSERT INTO doctors (full_name, specialty, phone, email, clinic, active) VALUES (?, ?, ?, ?, ?, 1)',
        name, spec, phone, email, clinic);
    });
    const doctorIds = all('SELECT id FROM doctors ORDER BY id').map((r) => r.id);

    // Test catalogue
    TESTS.forEach(([code, name, category, sampleType, price, tat, description, analytes]) => {
      const { lastInsertRowid } = run(
        'INSERT INTO tests (code, name, category, sample_type, price, turnaround_hours, description, active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
        code, name, category, sampleType, price, tat, description
      );
      analytes.forEach(([aName, unit, low, high, refText], index) => {
        run('INSERT INTO analytes (test_id, name, unit, ref_low, ref_high, ref_text, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
          lastInsertRowid, aName, unit || null, low ?? null, high ?? null, refText || null, index);
      });
    });
    const tests = all('SELECT * FROM tests ORDER BY id');

    // Patients
    PATIENTS.forEach(([name, gender, dob, phone, email, address, nationalId, blood], index) => {
      const [first, ...rest] = name.split(' ');
      run(`INSERT INTO patients (mrn, first_name, last_name, gender, date_of_birth, phone, email, address, national_id, blood_type, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        `MRN-2026-${pad(1001 + index)}`, first, rest.join(' '), gender, dob, phone, email, address, nationalId, blood,
        iso(daysAgo(60 - index, 10, 0)));
    });
    const patients = all('SELECT id FROM patients ORDER BY id').map((r) => r.id);

    // Orders, samples, results, invoices
    let accessionSeq = 1;
    ORDER_PLAN.forEach(([days, hour, status, paidState], index) => {
      const createdAt = daysAgo(days, hour, int(0, 55));
      const patientId = patients[index % patients.length];
      const referringId = doctorIds[index % doctorIds.length];
      const chosen = [];
      const count = int(1, 4);
      for (let i = 0; i < count; i += 1) {
        const candidate = pick(tests);
        if (!chosen.find((t) => t.id === candidate.id)) chosen.push(candidate);
      }
      const total = chosen.reduce((sum, t) => sum + t.price, 0);
      const orderNo = `ORD-2026-${pad(1 + index)}`;
      const collectedAt = status === 'requested' ? null : iso(new Date(createdAt.getTime() + 20 * 60000));
      const verifiedAt = status === 'verified' ? iso(new Date(createdAt.getTime() + 5 * 3600 * 1000)) : null;

      const { lastInsertRowid: orderId } = run(
        `INSERT INTO orders (order_no, patient_id, doctor_id, created_by, status, priority, clinical_notes, total_amount,
                             created_at, collected_at, verified_by, verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        orderNo, patientId, referringId, status === 'requested' ? doctorId : receptionId, status,
        index % 7 === 0 ? 'Urgent' : 'Routine',
        pick(['Routine annual check-up.', 'Fatigue and general weakness.', 'Follow-up for diabetes control.',
          'Pre-operative screening.', 'Recurrent abdominal pain.', 'Persistent cough for two weeks.', null]),
        total, iso(createdAt), collectedAt, verifiedAt ? doctorId : null, verifiedAt
      );

      // Samples: one per distinct sample type in the order
      const sampleTypes = [...new Set(chosen.map((t) => t.sample_type))];
      const sampleIdByType = {};
      sampleTypes.forEach((type, i) => {
        let sampleStatus = 'pending';
        if (status === 'collected') sampleStatus = 'collected';
        if (status === 'in_process') sampleStatus = 'in_process';
        if (status === 'resulted' || status === 'verified') sampleStatus = 'completed';
        const { lastInsertRowid } = run(
          `INSERT INTO samples (accession_no, order_id, sample_type, status, collected_by, collected_at, received_by, received_at, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          `ACC-2026-${pad(accessionSeq++)}`, orderId, type, sampleStatus,
          sampleStatus === 'pending' ? null : receptionId, collectedAt,
          ['received', 'in_process', 'completed'].includes(sampleStatus) ? techId : null,
          ['received', 'in_process', 'completed'].includes(sampleStatus)
            ? iso(new Date(createdAt.getTime() + 45 * 60000)) : null,
          null
        );
        sampleIdByType[type] = lastInsertRowid;
      });

      // Order items, plus results for the tests that already have them
      chosen.forEach((test, i) => {
        const hasResults = status === 'resulted' || status === 'verified';
        const { lastInsertRowid: itemId } = run(
          `INSERT INTO order_items (order_id, test_id, price, status, result_entered_by, result_entered_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
          orderId, test.id, test.price, hasResults ? 'resulted' : 'pending',
          hasResults ? techId : null,
          hasResults ? iso(new Date(createdAt.getTime() + 3 * 3600 * 1000)) : null
        );
        if (!hasResults) return;
        const analytes = all('SELECT * FROM analytes WHERE test_id = ? ORDER BY sort_order', test.id);
        analytes.forEach((analyte) => {
          const value = makeValue(analyte);
          run(`INSERT INTO results (order_item_id, analyte_id, value, unit, ref_range, flag, comment, entered_by, entered_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            itemId, analyte.id, value, analyte.unit || null, refRangeText(analyte), flagFor(value, analyte), null, techId,
            iso(new Date(createdAt.getTime() + 3 * 3600 * 1000 + i * 60000)));
        });
      });

      // Invoice and payments
      let paid = 0;
      if (paidState === 'Paid') paid = total;
      if (paidState === 'Partially Paid') paid = Math.round(total * 0.5);
      const status2 = paid === 0 ? 'Unpaid' : (paid >= total ? 'Paid' : 'Partially Paid');
      const { lastInsertRowid: invoiceId } = run(
        'INSERT INTO invoices (invoice_no, order_id, patient_id, total, paid, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        `INV-2026-${pad(1 + index)}`, orderId, patientId, total, paid, status2, iso(createdAt)
      );
      if (paid > 0) {
        run('INSERT INTO payments (invoice_id, amount, method, reference, received_by, paid_at) VALUES (?, ?, ?, ?, ?, ?)',
          invoiceId, paid, pick(['Cash', 'Card', 'Cash', 'Bank Transfer']), paid > 200 ? `TRX-${int(100000, 999999)}` : null,
          receptionId, iso(new Date(createdAt.getTime() + 10 * 60000)));
      }

      run('INSERT INTO audit_log (user_id, action, entity, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        status === 'requested' ? doctorId : receptionId, 'order.created', 'order', String(orderId),
        `Order ${orderNo} created with ${chosen.length} test(s)`, iso(createdAt));
    });

    return { users: USERS.length, patients: PATIENTS.length, tests: TESTS.length, orders: ORDER_PLAN.length };
  });
}

function seedIfEmpty() {
  if (!isEmpty()) return null;
  return seed();
}

module.exports = { seed, seedIfEmpty };

// Allow `npm run seed` to rebuild the demo database from scratch.
if (require.main === module) {
  const { db } = require('./db');
  if (process.argv.includes('--force')) {
    ['payments', 'invoices', 'results', 'order_items', 'samples', 'orders', 'analytes', 'tests', 'patients',
      'doctors', 'sessions', 'audit_log', 'users'].forEach((t) => db.exec(`DELETE FROM ${t}`));
  }
  const summary = isEmpty() ? seed() : null;
  console.log(summary ? `Seed complete: ${JSON.stringify(summary)}` : 'Database already contains data.');
}
