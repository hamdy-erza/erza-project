'use strict';
const express = require('express');
const { get } = require('../db');
const { asyncHandler, validate } = require('../http');
const { verifyPassword, createSession, destroySession, readToken, requireAuth } = require('../auth');

const router = express.Router();

// POST /api/auth/login - exchange credentials for a session token
router.post('/login', asyncHandler((req, res) => {
  const errors = validate(req.body, {
    username: { required: true, maxLength: 60 },
    password: { required: true, maxLength: 120 }
  });
  if (errors) return res.status(422).json({ error: 'Please check the submitted fields.', fields: errors });

  const user = get('SELECT * FROM users WHERE username = ?', String(req.body.username).trim().toLowerCase());
  if (!user || !verifyPassword(req.body.password, user.password_hash)) {
    return res.status(401).json({ error: 'Incorrect username or password.' });
  }
  if (user.role === 'owner') {
    return res.status(403).json({ error: 'This account signs in from the owner page.' });
  }
  if (user.role === 'patient') {
    return res.status(403).json({ error: 'This account signs in from the patient portal.' });
  }
  const { token, expiresAt } = createSession(user.id);
  res.cookie('erza_session', token, { httpOnly: true, sameSite: 'lax', expires: new Date(expiresAt) });
  res.json({
    token,
    user: { id: user.id, username: user.username, role: user.role, fullName: user.full_name, jobTitle: user.job_title }
  });
}));

// POST /api/auth/logout
router.post('/logout', asyncHandler((req, res) => {
  destroySession(readToken(req));
  res.clearCookie('erza_session');
  res.status(204).end();
}));

// GET /api/auth/me - the signed-in user, used to restore a session on reload
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, username: req.user.username, role: req.user.role, fullName: req.user.full_name, jobTitle: req.user.job_title } });
});

module.exports = router;
