import { Router } from 'express';
import { z } from 'zod';
import { natureDb } from '../../config/synapse.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { getRecord, httpError, isDuplicateError } from '../../utils/synapse-db.js';

const router = Router();
const paramsSchema = z.object({ id: z.string().min(1).max(128) });
const bodySchema = z.object({
  summary: z.string().trim().min(10).max(3000), wasteCollectedKg: z.number().min(0).max(1000000).nullable().optional(),
  beforeImageUrl: z.string().min(1).max(1000), afterImageUrl: z.string().min(1).max(1000)
});
const schema = z.object({ body: bodySchema, params: paramsSchema, query: z.object({}) });

router.post('/:id/outcome', requireAuth, validate(schema), async (req, res, next) => {
  try {
    const campaignId = String(req.params.id);
    const campaign = await getRecord('cleanup_campaigns', campaignId);
    if (!campaign) throw httpError(404, 'Không tìm thấy chiến dịch');
    const participationId = `${campaignId}_${req.user!.id}`;
    const participant = await getRecord('campaign_participants', participationId);
    if (campaign.organizerId !== req.user!.id && !participant) throw httpError(403, 'Chỉ người tổ chức hoặc thành viên chiến dịch mới có thể gửi kết quả');
    if (!['APPROVED', 'COMPLETED'].includes(String(campaign.status))) throw httpError(400, 'Chiến dịch chưa sẵn sàng để gửi kết quả');
    if (await getRecord('cleanup_outcomes', campaignId)) throw httpError(409, 'Chiến dịch đã có báo cáo kết quả');
    const now = new Date().toISOString();
    const outcome = {
      id: campaignId, campaignId, campaignTitle: campaign.title, reportId: campaign.reportId ?? null,
      ...req.body, status: 'PENDING', submittedById: req.user!.id, submittedByName: req.user!.fullName,
      adminNote: null, createdAt: now, updatedAt: now
    };
    try { await natureDb.createDocument('cleanup_outcomes', { id: campaignId, data: outcome }); }
    catch (error) { if (isDuplicateError(error)) throw httpError(409, 'Chiến dịch đã có báo cáo kết quả'); throw error; }
    res.status(201).json({ success: true, data: outcome });
  } catch (error) { next(error); }
});

export default router;
