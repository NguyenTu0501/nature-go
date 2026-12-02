import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import * as service from './auth.service.js';

const router = Router();
const body = (schema: z.ZodTypeAny) => z.object({ body: schema, params: z.object({}), query: z.object({}) });
const credentials = z.object({ email: z.string().email().max(254), password: z.string().min(8).max(128) });
router.post('/register', validate(body(credentials.extend({ fullName: z.string().trim().min(2).max(100) }))), async (req, res, next) => {
  try { res.status(201).json({ success: true, data: await service.register(req.body) }); } catch (error) { next(error); }
});
router.post('/login', validate(body(credentials)), async (req, res, next) => {
  try { res.json({ success: true, data: await service.login(req.body) }); } catch (error) { next(error); }
});
router.get('/me', requireAuth, async (req, res, next) => {
  try { const user = await service.findUser(req.user!.id); if (!user) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Không tìm thấy tài khoản' } }); return; } const { passwordHash: _p, updatedAt: _u, ...publicUser } = user; res.json({ success: true, data: { user: publicUser } }); } catch (error) { next(error); }
});
export default router;
