'use strict';
/** Entry point: prepare the database, then start the HTTP server. */
const app = require('./src/app');
const config = require('./src/config');
const { dbFile } = require('./src/db');
const { seedIfEmpty } = require('./src/seed');
const { ensureDemoCase, ensureCaseForPhone } = require('./src/demo-case');

// A fresh deployment (or a restart with an empty disk) always comes up with
// realistic demo data, so the demo link never shows an empty application.
const seeded = seedIfEmpty();
// One ready-made case so the system can be demonstrated without preparation.
ensureDemoCase();
// Accounts created on the website also get one finished case, so signing in as
// any of the demonstration patients shows a booking and a released result.
['01157964106'].forEach((phone) => ensureCaseForPhone(phone));
if (seeded) console.log('Demo data created:', JSON.stringify(seeded));

const server = app.listen(config.port, () => {
  console.log(`ERZA server listening on http://localhost:${config.port}`);
  console.log(`Database: ${dbFile}`);
});

const shutdown = () => server.close(() => process.exit(0));
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
