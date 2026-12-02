import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { synapse, ocsBucket } from '../../config/synapse.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { logger } from '../../config/logger.js';

const router = Router();
const accepted = new Set(['image/jpeg', 'image/png', 'image/webp']);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, callback) => accepted.has(file.mimetype) ? callback(null, true) : callback(Object.assign(new Error('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP'), { status: 400 })) });
router.post('/image', requireAuth, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) { res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Vui lòng đính kèm tệp ảnh trong trường file' } }); return; }
    const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as const)[req.file.mimetype as 'image/jpeg' | 'image/png' | 'image/webp'];
    const key = `images/${Date.now()}-${randomUUID()}.${extension}`;
    await synapse.ocs.putObject(ocsBucket, key, req.file.buffer, { contentType: req.file.mimetype });
    res.status(201).json({ success: true, data: { key, url: `/api/uploads/file/${key}` } });
  } catch (error) { next(error); }
});
router.get('/file/*', async (req, res, next) => {
  try {
    const key = String((req.params as Record<string, string>)['0'] ?? '').replace(/^\/+/, '');
    if (!key || key.split('/').some(part => part === '..')) { res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: 'Đường dẫn ảnh không hợp lệ' } }); return; }
    const signed = await synapse.ocs.presign(ocsBucket, key, { method: 'GET', expiresIn: 900 });
    res.redirect(302, signed.url);
  } catch (error) { logger.warn({ err: error }, 'Image presign failed'); next(error); }
});
export default router;
