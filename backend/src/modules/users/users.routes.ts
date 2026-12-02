import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { getActivities, updateUser } from '../auth/auth.service.js';

const router = Router();
const schema = z.object({ body: z.object({ fullName: z.string().trim().min(2).max(100).optional(), avatarUrl: z.string().url().or(z.string().startsWith('/api/uploads/file/')).nullable().optional(), bio: z.string().max(500).nullable().optional() }).refine(value => Object.keys(value).length > 0), params: z.object({}), query: z.object({}) });
router.patch('/me', requireAuth, validate(schema), async (req, res, next) => {
  try { res.json({ success: true, data: { user: await updateUser(req.user!.id, req.body) } }); } catch (error) { next(error); }
});
router.get('/me/activities', requireAuth, async (req, res, next) => {
  try { res.json({ success: true, data: await getActivities(req.user!.id) }); } catch (error) { next(error); }
});
export default router;
