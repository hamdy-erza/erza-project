'use strict';
/** Entry point: prepare the database, then start the HTTP server. */
const app = require('./src/app');
const config = require('./src/config');
const { dbFile } = require('./src/db');
const { seedIfEmpty } = require('./src/seed');

// A fresh deployment (or a restart with an empty disk) always comes up with
// realistic demo data, so the demo link never shows an empty application.
const seeded = seedIfEmpty();
if (seeded) console.log('Demo data created:', JSON.stringify(seeded));

const server = app.listen(config.port, () => {
  console.log(`ERZA server listening on http://localhost:${config.port}`);
  console.log(`Database: ${dbFile}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
