import { Router } from 'express';
import { requireRole, verifyToken } from '../middleware/auth.ts';

export const authCheckRouter = Router();

authCheckRouter.get('/api/auth-check', verifyToken, (req, res) => {
  res.json({ ok: true, user: req.user });
});

authCheckRouter.get('/api/auth-check/operator', verifyToken, requireRole('operator'), (req, res) => {
  res.json({ ok: true, role: req.user?.role });
});

authCheckRouter.get('/api/auth-check/admin', verifyToken, requireRole('admin'), (req, res) => {
  res.json({ ok: true, role: req.user?.role });
});
