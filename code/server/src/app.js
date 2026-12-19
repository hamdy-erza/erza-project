'use strict';
const path = require('path');
const express = require('express');
const config = require('./config');

const app = express();

// This deployment is a private demonstration, not a public listing: every
// response tells search engines to keep out, and robots.txt repeats it.
app.use((req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  next();
});
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /\n');
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

// ---- API ---------------------------------------------------------------
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'erza-api', time: new Date().toISOString() }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/public', require('./routes/public'));
app.use('/api/owner', require('./routes/owner'));
app.use('/api/portal', require('./routes/portal'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/catalog', require('./routes/catalog'));
app.use('/api/orders', require('./routes/orders').router);
app.use('/api/billing', require('./routes/billing'));
app.use('/api/lab', require('./routes/lab'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint not found.' }));

// ---- React client ------------------------------------------------------
// The built single page application is served from the same origin, so one
// deployment hosts both halves of the system.
app.use(express.static(config.clientDist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(config.clientDist, 'index.html'), (err) => {
    if (err) res.status(200).send('ERZA API is running. Build the React client with "npm run build" to serve the interface.');
  });
});

// ---- error handling ----------------------------------------------------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'An unexpected error occurred. Please try again.' });
});

module.exports = app;
