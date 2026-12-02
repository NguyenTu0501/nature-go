import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { natureDb } from '../../config/synapse.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import { formatCampaign, formatReport, queryRecords } from '../../utils/synapse-db.js';

const router = Router();
const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const;
const statuses = ['PENDING', 'APPROVED', 'REJECTED', 'RESOLVED'] as const;
const wrap = <T extends Record<string, unknown>>(result: unknown): T[] => {
  if (Array.isArray(result)) return result as T[];
  if (!result || typeof result !== 'object') return [];
  const value = result as { documents?: T[]; data?: T[]; results?: T[]; items?: T[] };
  return value.documents ?? value.data ?? value.results ?? value.items ?? [];
};
const record = <T extends object>(row: T | { id?: string; data?: T }): T => {
  const value = row as { id?: string; data?: T };
  if (value && typeof value === 'object' && value.data) return { ...value.data, ...(value.id ? { id: value.id } : {}) } as T;
  return row as T;
};

const listSchema = z.object({ body: z.unknown().optional(), params: z.object({}), query: z.object({ status: z.enum([...statuses, 'ALL']).optional(), severity: z.enum(severities).optional(), search: z.string().max(120).optional() }) });
const idSchema = z.object({ body: z.unknown().optional(), params: z.object({ id: z.string().min(1).max(128) }), query: z.object({}) });
const createSchema = z.object({ body: z.object({
  title: z.string().trim().min(3).max(120), description: z.string().trim().min(10).max(3000), severity: z.enum(severities),
  latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), address: z.string().trim().min(3).max(300),
  imageUrl: z.string().min(1).max(1000)
}), params: z.object({}), query: z.object({}) });

router.get('/', optionalAuth, validate(listSchema), async (req, res, next) => {
  try {
    const query = req.query as { status?: string; severity?: typeof severities[number]; search?: string };
    const admin = req.user?.role === 'ADMIN';
    let where: Record<string, unknown> = { status: { in: ['APPROVED', 'RESOLVED'] } };
    if (admin && query.status && query.status !== 'ALL') where = { status: { eq: query.status } };
    else if (admin && (!query.status || query.status === 'ALL')) where = {};
    else if (!admin && query.status && ['APPROVED', 'RESOLVED'].includes(query.status)) where = { status: { eq: query.status } };
    if (query.severity) where.severity = { eq: query.severity };
    const rows = await queryRecords('pollution_reports', Object.keys(where).length > 0 ? where : undefined);
    const search = query.search?.toLocaleLowerCase();
    const reports = rows
      .filter(report => !search || `${report.title ?? ''} ${report.address ?? ''}`.toLocaleLowerCase().includes(search))
      .sort((a, b) => Date.parse(String(b.createdAt ?? '')) - Date.parse(String(a.createdAt ?? '')))
      .map(report => formatReport(report));
    res.json({ success: true, data: reports });
  } catch (error) { next(error); }
});

router.get('/:id', optionalAuth, validate(idSchema), async (req, res, next) => {
  try {
    let row: unknown;
    try { row = await natureDb.getDocument('pollution_reports', String(req.params.id)); }
    catch { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Không tìm thấy báo cáo' } }); return; }
    const report = record(row as Record<string, unknown> | { data?: Record<string, unknown> });
    if (!report || !report.id) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Không tìm thấy báo cáo' } }); return; }
    if (req.user?.role !== 'ADMIN' && !['APPROVED', 'RESOLVED'].includes(String(report.status))) { res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Không tìm thấy báo cáo' } }); return; }
    const campaigns = await natureDb.queryDocuments('cleanup_campaigns', { where: { reportId: { eq: report.id } }, limit: 100 });
    const formattedCampaigns = wrap<Record<string, unknown>>(campaigns)
      .map(item => record(item))
      .filter(campaign => req.user?.role === 'ADMIN' || ['APPROVED', 'COMPLETED'].includes(String(campaign.status)))
      .map(campaign => formatCampaign(campaign));
    res.json({ success: true, data: { ...formatReport(report), campaigns: formattedCampaigns } });
  } catch (error) { next(error); }
});

router.post('/', requireAuth, validate(createSchema), async (req, res, next) => {
  try {
    const now = new Date().toISOString();
    const report = { id: `rep_${randomUUID().replaceAll('-', '')}`, ...req.body, status: 'PENDING', reporterId: req.user!.id, reporterName: req.user!.fullName, adminNote: null, createdAt: now, updatedAt: now };
    await natureDb.createDocument('pollution_reports', { id: report.id, data: report });
    res.status(201).json({ success: true, data: formatReport(report) });
  } catch (error) { next(error); }
});

export default router;
