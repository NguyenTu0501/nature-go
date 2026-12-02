import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { natureDb } from '../../config/synapse.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { getRecord, httpError, isDuplicateError, queryRecords, unwrapDocument } from '../../utils/synapse-db.js';

const router = Router();
const visibleStatuses = ['APPROVED', 'COMPLETED'] as const;
const allStatuses = ['PENDING', 'APPROVED', 'REJECTED', 'COMPLETED'] as const;
const routeSchema = (body: z.ZodTypeAny, params: z.ZodTypeAny = z.object({}), query: z.ZodTypeAny = z.object({})) => z.object({ body, params, query });
const empty = z.object({}).strict();
const idParams = z.object({ id: z.string().min(1).max(128) });
const parseCount = (record: Record<string, unknown> | null) => Math.max(0, Number(record?.participantsCount) || 0);

router.get('/', optionalAuth, validate(routeSchema(z.unknown().optional(), empty, z.object({
  status: z.enum([...allStatuses, 'ALL']).optional(), reportId: z.string().min(1).max(128).optional()
}))), async (req, res, next) => {
  try {
    const query = req.query as { status?: typeof allStatuses[number] | 'ALL'; reportId?: string };
    const isAdmin = req.user?.role === 'ADMIN';
    let where: Record<string, unknown> = { status: { in: visibleStatuses } };
    if (isAdmin && query.status === 'ALL') where = {};
    else if (isAdmin && query.status) where = { status: { eq: query.status } };
    if (query.reportId) where.reportId = { eq: query.reportId };
    const campaigns = await queryRecords('cleanup_campaigns', where);
    res.json({ success: true, data: campaigns.map(campaign => ({
      id: campaign.id, title: campaign.title, description: campaign.description, status: campaign.status,
      startDate: campaign.startDate, endDate: campaign.endDate, locationName: campaign.locationName,
      latitude: campaign.latitude, longitude: campaign.longitude, maxParticipants: campaign.maxParticipants,
      participantsCount: campaign.participantsCount, coverImageUrl: campaign.coverImageUrl ?? null,
      reportId: campaign.reportId ?? null,
      organizer: { id: campaign.organizerId, fullName: campaign.organizerName }, createdAt: campaign.createdAt
    })) });
  } catch (error) { next(error); }
});

router.get('/:id', optionalAuth, validate(routeSchema(z.unknown().optional(), idParams)), async (req, res, next) => {
  try {
    const id = String(req.params.id);
    const campaign = await getRecord('cleanup_campaigns', id);
    if (!campaign || (req.user?.role !== 'ADMIN' && !visibleStatuses.includes(campaign.status as typeof visibleStatuses[number]))) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Không tìm thấy chiến dịch' } }); return;
    }
    const [participants, outcome] = await Promise.all([
      queryRecords('campaign_participants', { campaignId: { eq: id } }),
      getRecord('cleanup_outcomes', id)
    ]);
    const isJoined = req.user ? participants.some(person => person.userId === req.user!.id) : false;
    res.json({ success: true, data: {
      ...campaign,
      organizer: { id: campaign.organizerId, fullName: campaign.organizerName },
      participants: participants.map(person => ({ id: person.userId, fullName: person.userFullName, avatarUrl: person.userAvatarUrl ?? null, joinedAt: person.joinedAt })),
      isJoined, outcome
    } });
  } catch (error) { next(error); }
});

const createSchema = routeSchema(z.object({
  title: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(3000),
  startDate: z.string().datetime(), endDate: z.string().datetime(), locationName: z.string().trim().min(3).max(300),
  latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180),
  maxParticipants: z.number().int().min(1).max(10000), coverImageUrl: z.string().max(1000).nullable().optional(),
  reportId: z.string().min(1).max(128).optional()
}).refine(data => Date.parse(data.endDate) > Date.parse(data.startDate), { path: ['endDate'], message: 'Thời gian kết thúc phải sau thời gian bắt đầu' }));

router.post('/', requireAuth, validate(createSchema), async (req, res, next) => {
  try {
    if (req.body.reportId) {
      const report = await getRecord('pollution_reports', req.body.reportId);
      if (!report || !['APPROVED', 'RESOLVED'].includes(String(report.status))) throw httpError(400, 'Chỉ có thể gắn chiến dịch với báo cáo đã được duyệt');
    }
    const now = new Date().toISOString();
    const campaign = {
      id: `cmp_${randomUUID().replaceAll('-', '')}`, ...req.body, status: 'PENDING', participantsCount: 0,
      organizerId: req.user!.id, organizerName: req.user!.fullName, adminNote: null, createdAt: now, updatedAt: now
    };
    await natureDb.createDocument('cleanup_campaigns', { id: campaign.id, data: campaign });
    res.status(201).json({ success: true, data: campaign });
  } catch (error) { next(error); }
});

router.post('/:id/join', requireAuth, validate(routeSchema(empty, idParams)), async (req, res, next) => {
  try {
    const campaignId = String(req.params.id);
    const campaign = await getRecord('cleanup_campaigns', campaignId);
    if (!campaign) throw httpError(404, 'Không tìm thấy chiến dịch');
    if (campaign.status !== 'APPROVED') throw httpError(400, 'Chỉ có thể tham gia chiến dịch đã được duyệt');
    const participationId = `${campaignId}_${req.user!.id}`;
    if (await getRecord('campaign_participants', participationId)) throw httpError(400, 'Bạn đã tham gia chiến dịch này rồi');

    const reserved = await natureDb.increment('cleanup_campaigns', campaignId, { field: 'participantsCount', by: 1 });
    const current = Number(reserved.data?.participantsCount ?? reserved.object?.participantsCount ?? parseCount(campaign) + 1);
    if (current > Number(campaign.maxParticipants)) {
      await natureDb.increment('cleanup_campaigns', campaignId, { field: 'participantsCount', by: -1 });
      throw httpError(400, 'Chiến dịch đã đủ số lượng tình nguyện viên');
    }
    const participant = {
      id: participationId, campaignId, campaignTitle: campaign.title, userId: req.user!.id,
      userFullName: req.user!.fullName, userAvatarUrl: null, joinedAt: new Date().toISOString()
    };
    try { await natureDb.createDocument('campaign_participants', { id: participationId, data: participant }); }
    catch (error) {
      await natureDb.increment('cleanup_campaigns', campaignId, { field: 'participantsCount', by: -1 });
      if (isDuplicateError(error)) throw httpError(400, 'Bạn đã tham gia chiến dịch này rồi');
      throw error;
    }
    res.json({ success: true, data: { joined: true, participantsCount: current } });
  } catch (error) { next(error); }
});

router.delete('/:id/leave', requireAuth, validate(routeSchema(empty, idParams)), async (req, res, next) => {
  try {
    const campaignId = String(req.params.id);
    const campaign = await getRecord('cleanup_campaigns', campaignId);
    if (!campaign) throw httpError(404, 'Không tìm thấy chiến dịch');
    const participationId = `${campaignId}_${req.user!.id}`;
    const existing = await getRecord('campaign_participants', participationId);
    if (!existing) { res.json({ success: true, data: { joined: false, participantsCount: parseCount(campaign) } }); return; }
    await natureDb.deleteDocument('campaign_participants', participationId);
    const updated = await natureDb.increment('cleanup_campaigns', campaignId, { field: 'participantsCount', by: -1 });
    res.json({ success: true, data: { joined: false, participantsCount: parseCount(unwrapDocument(updated)) } });
  } catch (error) { next(error); }
});

export default router;
