'use strict';
const path = require('path');

// Central configuration. Everything that differs between a laptop and a hosted
// demo (port, data directory, secrets) is read from the environment here.
const rootDir = path.resolve(__dirname, '..', '..');

module.exports = {
  port: Number(process.env.PORT) || 3000,
  // A hosted free tier can point DATA_DIR at a mounted disk; locally it defaults
  // to <repo>/data so the database survives restarts.
  dataDir: process.env.DATA_DIR || path.join(rootDir, 'data'),
  dbFile: process.env.DB_FILE || null,
  // Secret used to sign session tokens. It is never stored in the repository:
  // production reads SESSION_SECRET from the environment, and a local run gets
  // a random secret that lasts for that run only.
  sessionSecret: process.env.SESSION_SECRET || require('crypto').randomBytes(32).toString('hex'),
  sessionHours: Number(process.env.SESSION_HOURS) || 12,
  clientDist: path.join(rootDir, 'frontend', 'dist'),
  rootDir
};
