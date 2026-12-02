import { Router } from 'express';
import { z } from 'zod';
import { natureDb } from '../../config/synapse.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { requireRole } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { formatCampaign, formatReport, getRecord, httpError, queryRecords } from '../../utils/synapse-db.js';

const router = Router();
const idParams = z.object({ id: z.string().min(1).max(128) });
const empty = z.object({});
const statusNoteSchema = (statuses: readonly [string, ...string[]]) => z.object({
  status: z.enum(statuses), adminNote: z.string().trim().max(500).optional()
});
const routeSchema = (body: z.ZodTypeAny, params: z.ZodTypeAny = empty) => z.object({ body, params, query: empty });
router.use(requireAuth, requireRole('ADMIN'));

router.get('/stats', async (_req, res, next) => {
  try {
    const [reports, campaigns, outcomes] = await Promise.all([
      queryRecords('pollution_reports'), queryRecords('cleanup_campaigns'), queryRecords('cleanup_outcomes')
    ]);
    res.json({ success: true, data: {
      totalReports: reports.length,
      pendingReports: reports.filter(item => item.status === 'PENDING').length,
      resolvedReports: reports.filter(item => item.status === 'RESOLVED').length,
      totalCampaigns: campaigns.length,
      pendingCampaigns: campaigns.filter(item => item.status === 'PENDING').length,
      pendingOutcomes: outcomes.filter(item => item.status === 'PENDING').length,
      totalParticipants: campaigns.reduce((sum, item) => sum + (Number(item.participantsCount) || 0), 0)
    } });
  } catch (error) { next(error); }
});

router.get('/moderation-queue', async (_req, res, next) => {
  try {
    const [pendingReports, pendingCampaigns, pendingOutcomes] = await Promise.all([
      queryRecords('pollution_reports', { status: { eq: 'PENDING' } }),
      queryRecords('cleanup_campaigns', { status: { eq: 'PENDING' } }),
      queryRecords('cleanup_outcomes', { status: { eq: 'PENDING' } })
    ]);
    res.json({
      success: true,
      data: {
        pendingReports: pendingReports.map(formatReport),
        pendingCampaigns: pendingCampaigns.map(formatCampaign),
        pendingOutcomes
      }
    });
  } catch (error) { next(error); }
});

async function moderate(collection: string, id: string, status: string, adminNote?: string) {
  const current = await getRecord(collection, id);
  if (!current) throw httpError(404, 'Không tìm thấy mục cần kiểm duyệt');
  if (current.status !== 'PENDING') throw httpError(400, 'Chỉ mục đang chờ duyệt mới có thể kiểm duyệt');
  const updated = { status, adminNote: adminNote ?? null, updatedAt: new Date().toISOString() };
  await natureDb.updateDocument(collection, id, { data: updated });
  return { ...(current ?? {}), ...updated, id };
}

router.patch('/reports/:id/moderate', validate(routeSchema(statusNoteSchema(['APPROVED', 'REJECTED']), idParams)), async (req, res, next) => {
  try {
    const report = await moderate('pollution_reports', String(req.params.id), req.body.status, req.body.adminNote);
    res.json({ success: true, data: formatReport(report) });
  } catch (error) { next(error); }
});

router.patch('/campaigns/:id/moderate', validate(routeSchema(statusNoteSchema(['APPROVED', 'REJECTED']), idParams)), async (req, res, next) => {
  try {
    const campaign = await moderate('cleanup_campaigns', String(req.params.id), req.body.status, req.body.adminNote);
    res.json({ success: true, data: formatCampaign(campaign) });
  } catch (error) { next(error); }
});

router.patch('/outcomes/:id/moderate', validate(routeSchema(statusNoteSchema(['VERIFIED', 'REJECTED']), idParams)), async (req, res, next) => {
  try {
    const outcomeId = String(req.params.id);
    const outcome = await getRecord('cleanup_outcomes', outcomeId);
    if (!outcome) throw httpError(404, 'Không tìm thấy kết quả dọn dẹp');
    if (outcome.status !== 'PENDING') throw httpError(400, 'Chỉ kết quả đang chờ duyệt mới có thể kiểm duyệt');
    const campaign = await getRecord('cleanup_campaigns', outcome.campaignId ? String(outcome.campaignId) : outcomeId);
    if (!campaign) throw httpError(404, 'Không tìm thấy chiến dịch liên quan');
    const adminNote = req.body.adminNote ?? null;
    const updatedAt = new Date().toISOString();
    await natureDb.updateDocument('cleanup_outcomes', outcomeId, { data: { status: req.body.status, adminNote, updatedAt } });
    if (req.body.status === 'VERIFIED') {
      await natureDb.updateDocument('cleanup_campaigns', String(campaign.id ?? outcome.campaignId), { data: { status: 'COMPLETED', updatedAt } });
      if (campaign.reportId) {
        const report = await getRecord('pollution_reports', String(campaign.reportId));
        if (report) await natureDb.updateDocument('pollution_reports', String(campaign.reportId), { data: { status: 'RESOLVED', updatedAt } });
      }
    }
    res.json({ success: true, data: { ...outcome, status: req.body.status, adminNote, updatedAt } });
  } catch (error) { next(error); }
});

export default router;
