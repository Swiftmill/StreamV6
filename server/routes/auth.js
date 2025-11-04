import express from 'express';
import csrf from 'csurf';
import { authenticate, getAllUsers, createUser, updateUser, toggleUser, resetPassword } from '../lib/auth.js';
import { loginSchema } from '../lib/validators.js';
import { logAudit } from '../lib/audit.js';

const router = express.Router();
const csrfProtection = csrf({ cookie: false });

router.post('/login', csrfProtection, async (req, res) => {
  try {
    const { username, password } = loginSchema.parse(req.body);
    const user = await authenticate(username, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    req.session.user = { username: user.username, role: user.role };
    await logAudit({ actor: user.username, action: 'auth.login', target: user.username, details: {} });
    res.json({ user: req.session.user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/logout', csrfProtection, (req, res) => {
  if (req.session.user) {
    logAudit({ actor: req.session.user.username, action: 'auth.logout', target: req.session.user.username, details: {} });
  }
  req.session.destroy(() => {
    res.status(204).end();
  });
});

router.get('/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ user: null });
  }
  res.json({ user: req.session.user });
});

router.use((req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
});

router.get('/users', async (req, res) => {
  const users = await getAllUsers();
  res.json({ users: users.map(({ passHash, ...user }) => user) });
});

router.post('/users', csrfProtection, async (req, res) => {
  try {
    const user = await createUser(req.body, req.session.user.username);
    res.status(201).json({ user: { username: user.username, role: user.role, disabled: user.disabled } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/users/:username', csrfProtection, async (req, res) => {
  try {
    const updated = await updateUser(req.params.username, req.body, req.session.user.username);
    res.json({ user: { username: updated.username, role: updated.role, disabled: updated.disabled } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/users/:username/toggle', csrfProtection, async (req, res) => {
  try {
    const updated = await toggleUser(req.params.username, req.body.disabled, req.session.user.username);
    res.json({ user: { username: updated.username, role: updated.role, disabled: updated.disabled } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/users/:username/reset-password', csrfProtection, async (req, res) => {
  try {
    const updated = await resetPassword(req.params.username, req.body.password, req.session.user.username);
    res.json({ user: { username: updated.username, role: updated.role, disabled: updated.disabled } });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
