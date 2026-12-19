'use strict';
/**
 * Database access layer.
 *
 * The whole application talks to SQLite through this one module, using plain
 * SQL with positional parameters. Swapping the storage engine (for example to a
 * hosted PostgreSQL instance) only requires re-implementing the small query
 * helpers exported at the bottom of this file.
 */
const fs = require('fs');
const path = require('path');
const config = require('./config');

function openDatabase(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  // Preferred driver: better-sqlite3 (synchronous, fast, no server process).
  try {
    const Database = require('better-sqlite3');
    return new Database(file);
  } catch (err) {
    // Fallback: the SQLite module bundled with recent Node.js versions.
    const { DatabaseSync } = require('node:sqlite');
    return new DatabaseSync(file);
  }
}

const dbFile = config.dbFile || path.join(config.dataDir, 'erza.db');
const db = openDatabase(dbFile);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Create the schema if this is a fresh database.
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);


// ---- migrations ----------------------------------------------------------
/**
 * Brings a database created by an earlier version of the schema up to date.
 * Each step is written so it can run once and be skipped afterwards, which lets
 * a deployment keep its data across releases.
 */
function migrate() {
  // Column added when the public test pages started showing preparation notes.
  const testColumns = all('PRAGMA table_info(tests)');
  if (!testColumns.some((column) => column.name === 'preparation')) {
    db.exec('ALTER TABLE tests ADD COLUMN preparation TEXT');
  }

  const columns = all('PRAGMA table_info(users)');
  const table = get("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'");
  const needsPatientColumn = !columns.some((column) => column.name === 'patient_id');
  const needsPatientRole = table && !table.sql.includes("'patient'");
  if (!needsPatientColumn && !needsPatientRole) return;

  // Rebuild the users table: SQLite cannot change a column definition in place.
  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec('BEGIN');
  try {
    db.exec(`CREATE TABLE users_new (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL CHECK (role IN ('reception', 'technician', 'doctor', 'owner', 'patient')),
      full_name     TEXT NOT NULL,
      job_title     TEXT NOT NULL,
      patient_id    INTEGER REFERENCES patients(id) ON DELETE CASCADE,
      created_at    TEXT NOT NULL
    )`);
    db.exec(`INSERT INTO users_new (id, username, password_hash, role, full_name, job_title, patient_id, created_at)
             SELECT id, username, password_hash, role, full_name, job_title,
                    ${needsPatientColumn ? 'NULL' : 'patient_id'}, created_at FROM users`);
    db.exec('DROP TABLE users');
    db.exec('ALTER TABLE users_new RENAME TO users');
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }
}

// ---- small query helpers -------------------------------------------------
const all = (sql, ...params) => db.prepare(sql).all(...params);
const get = (sql, ...params) => db.prepare(sql).get(...params);
const run = (sql, ...params) => db.prepare(sql).run(...params);

/** Run a set of statements inside a transaction. */
function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

// Apply any pending migration now that the query helpers exist.
migrate();

/** True when the database has never been populated. */
function isEmpty() {
  const row = get('SELECT COUNT(*) AS n FROM users');
  return !row || row.n === 0;
}

module.exports = { db, dbFile, all, get, run, transaction, isEmpty };
