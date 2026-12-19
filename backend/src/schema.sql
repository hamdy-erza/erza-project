-- ERZA LIMS - relational schema (SQLite)
-- All timestamps are stored as ISO-8601 UTC strings.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('reception', 'technician', 'doctor', 'owner', 'patient')),
  full_name     TEXT NOT NULL,
  job_title     TEXT NOT NULL,
  patient_id    INTEGER REFERENCES patients(id) ON DELETE CASCADE,  -- set for patient accounts
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS patients (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  mrn           TEXT NOT NULL UNIQUE,          -- medical record number
  first_name    TEXT NOT NULL,
  last_name     TEXT NOT NULL,
  gender        TEXT NOT NULL CHECK (gender IN ('Male', 'Female')),
  date_of_birth TEXT NOT NULL,
  phone         TEXT,
  email         TEXT,
  address       TEXT,
  national_id   TEXT,
  blood_type    TEXT,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS registrations (   -- visit requests booked on the website
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  reference      TEXT NOT NULL UNIQUE,
  patient_id     INTEGER REFERENCES patients(id) ON DELETE SET NULL,
  full_name      TEXT NOT NULL,
  phone          TEXT NOT NULL,
  email          TEXT,
  requested_test TEXT,
  note           TEXT,
  created_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS doctors (            -- referring physicians (outside the lab)
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name  TEXT NOT NULL,
  specialty  TEXT NOT NULL,
  phone      TEXT,
  email      TEXT,
  clinic     TEXT,
  active     INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS tests (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  code             TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  category         TEXT NOT NULL,
  sample_type      TEXT NOT NULL,
  price            REAL NOT NULL,
  turnaround_hours INTEGER NOT NULL DEFAULT 24,
  description      TEXT,
  preparation      TEXT,                          -- what the patient should do before the sample is taken
  active           INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS analytes (           -- one row per measured value of a test
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  test_id    INTEGER NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  unit       TEXT,
  ref_low    REAL,
  ref_high   REAL,
  ref_text   TEXT,                              -- used for qualitative analytes
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no       TEXT NOT NULL UNIQUE,
  patient_id     INTEGER NOT NULL REFERENCES patients(id),
  doctor_id      INTEGER REFERENCES doctors(id),
  created_by     INTEGER NOT NULL REFERENCES users(id),
  status         TEXT NOT NULL DEFAULT 'requested'
                 CHECK (status IN ('requested', 'collected', 'in_process', 'resulted', 'verified', 'cancelled')),
  priority       TEXT NOT NULL DEFAULT 'Routine' CHECK (priority IN ('Routine', 'Urgent')),
  clinical_notes TEXT,
  total_amount   REAL NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL,
  collected_at   TEXT,
  verified_by    INTEGER REFERENCES users(id),
  verified_at    TEXT
);

CREATE TABLE IF NOT EXISTS order_items (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id          INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  test_id           INTEGER NOT NULL REFERENCES tests(id),
  price             REAL NOT NULL,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resulted')),
  result_entered_by INTEGER REFERENCES users(id),
  result_entered_at TEXT
);

CREATE TABLE IF NOT EXISTS samples (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  accession_no     TEXT NOT NULL UNIQUE,        -- lab accession number printed on the tube label
  order_id         INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sample_type      TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'collected', 'received', 'in_process', 'completed', 'rejected')),
  collected_by     INTEGER REFERENCES users(id),
  collected_at     TEXT,
  received_by      INTEGER REFERENCES users(id),
  received_at      TEXT,
  rejection_reason TEXT,
  notes            TEXT
);

CREATE TABLE IF NOT EXISTS results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  order_item_id INTEGER NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  analyte_id    INTEGER NOT NULL REFERENCES analytes(id),
  value         TEXT NOT NULL,
  unit          TEXT,
  ref_range     TEXT,
  flag          TEXT NOT NULL DEFAULT 'N' CHECK (flag IN ('N', 'H', 'L', 'A')),
  comment       TEXT,
  entered_by    INTEGER NOT NULL REFERENCES users(id),
  entered_at    TEXT NOT NULL,
  UNIQUE (order_item_id, analyte_id)
);

CREATE TABLE IF NOT EXISTS invoices (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_no TEXT NOT NULL UNIQUE,
  order_id   INTEGER NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
  patient_id INTEGER NOT NULL REFERENCES patients(id),
  total      REAL NOT NULL,
  paid       REAL NOT NULL DEFAULT 0,
  status     TEXT NOT NULL DEFAULT 'Unpaid' CHECK (status IN ('Unpaid', 'Partially Paid', 'Paid', 'Refunded')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id  INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount      REAL NOT NULL,
  method      TEXT NOT NULL CHECK (method IN ('Cash', 'Card', 'Bank Transfer', 'Insurance')),
  reference   TEXT,
  received_by INTEGER NOT NULL REFERENCES users(id),
  paid_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id),
  action     TEXT NOT NULL,
  entity     TEXT NOT NULL,
  entity_id  TEXT,
  details    TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_patient ON orders(patient_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_samples_order ON samples(order_id);
CREATE INDEX IF NOT EXISTS idx_results_item ON results(order_item_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
