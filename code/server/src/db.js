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

/** True when the database has never been populated. */
function isEmpty() {
  const row = get('SELECT COUNT(*) AS n FROM users');
  return !row || row.n === 0;
}

module.exports = { db, dbFile, all, get, run, transaction, isEmpty };
