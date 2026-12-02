import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  type Row = Record<string, unknown>;
  const collections = new Map<string, Map<string, Row>>();
  const rows = (name: string) => {
    let collection = collections.get(name);
    if (!collection) { collection = new Map<string, Row>(); collections.set(name, collection); }
    return collection;
  };
  const failure = (status: number, code: string, message: string) => Object.assign(new Error(message), { status, code });
  const natureDb = {
    async createDocument(collection: string, body: { id?: string; data?: Row }) {
      const id = body.id ?? String(body.data?.id ?? '');
      if (rows(collection).has(id)) throw failure(409, 'document_exists', 'Document already exists');
      const data = { ...(body.data ?? {}), id };
      rows(collection).set(id, data);
      return { id, data, version: 1 };
    },
    async getDocument(collection: string, id: string) {
      const data = rows(collection).get(id);
      if (!data) throw failure(404, 'document_not_found', 'Document not found');
      return { id, data, version: 1 };
    },
    async queryDocuments(collection: string, query: { where?: Record<string, unknown> } = {}) {
      let data = [...rows(collection).values()];
      for (const [field, condition] of Object.entries(query.where ?? {})) {
        if (!condition || typeof condition !== 'object') continue;
        const clause = condition as { eq?: unknown; in?: unknown[] };
        if ('eq' in clause) data = data.filter(row => row[field] === clause.eq);
        if ('in' in clause && Array.isArray(clause.in)) data = data.filter(row => clause.in!.includes(row[field]));
      }
      return { items: data, total: data.length, limit: 500, offset: 0, nextCursor: null };
    },
    async updateDocument(collection: string, id: string, body: { data?: Row }) {
      const previous = rows(collection).get(id);
      if (!previous) throw failure(404, 'document_not_found', 'Document not found');
      const data = { ...previous, ...(body.data ?? {}) };
      rows(collection).set(id, data);
      return { id, data, version: 2 };
    },
    async deleteDocument(collection: string, id: string) {
      if (!rows(collection).delete(id)) throw failure(404, 'document_not_found', 'Document not found');
      return { ok: true, id };
    },
    async increment(collection: string, id: string, body: { field: string; by?: number }) {
      const previous = rows(collection).get(id);
      if (!previous) throw failure(404, 'document_not_found', 'Document not found');
      const data = { ...previous, [body.field]: (Number(previous[body.field]) || 0) + (body.by ?? 1) };
      rows(collection).set(id, data);
      return { id, data, version: 2 };
    }
  };
  const ocs = {
    async putObject(_bucket: string, key: string) { return { key }; },
    async presign(_bucket: string, key: string) { return { url: `https://storage.example/${key}` }; }
  };
  return { collections, rows, natureDb, ocs };
});

vi.mock('../src/config/synapse.js', () => ({ natureDb: mocks.natureDb, synapse: { ocs: mocks.ocs }, ocsBucket: 'test-images' }));

import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../src/app.js';

describe('Nature GO API end-to-end flow', () => {
  beforeEach(async () => {
    mocks.collections.clear();
    const now = new Date().toISOString();
    mocks.rows('users').set('usr_admin_test', {
      id: 'usr_admin_test', fullName: 'Nature GO Admin', email: 'admin@naturego.test',
      passwordHash: await bcrypt.hash('Admin@123', 4), role: 'ADMIN', avatarUrl: null, bio: null,
      createdAt: now, updatedAt: now
    });
  });

  it('registers users, moderates a report and campaign, tracks participation, and verifies outcome', async () => {
    const adminLogin = await request(app).post('/api/auth/login').send({ email: 'admin@naturego.test', password: 'Admin@123' }).expect(200);
    const adminToken = adminLogin.body.data.token as string;
    const userRegister = await request(app).post('/api/auth/register').send({ fullName: 'Nguyễn Minh Quân', email: 'quan@example.com', password: 'Password123' }).expect(201);
    const userToken = userRegister.body.data.token as string;
    const secondRegister = await request(app).post('/api/auth/register').send({ fullName: 'Trần Thu Hà', email: 'ha@example.com', password: 'Password123' }).expect(201);
    const secondToken = secondRegister.body.data.token as string;

    const reportResponse = await request(app).post('/api/reports').set('Authorization', `Bearer ${userToken}`).send({
      title: 'Rác ven kênh Hòa Quý', description: 'Nhiều túi nhựa và rác sinh hoạt cần được thu gom.',
      severity: 'HIGH', latitude: 16.0123, longitude: 108.2456, address: 'Hòa Quý, Đà Nẵng', imageUrl: '/api/uploads/file/seed/report.svg'
    }).expect(201);
    const reportId = reportResponse.body.data.id as string;
    expect(reportResponse.body.data.status).toBe('PENDING');
    expect(reportResponse.body.data.reporter).toEqual({ id: userRegister.body.data.user.id, fullName: 'Nguyễn Minh Quân' });
    expect((await request(app).get('/api/reports')).body.data).toHaveLength(0);
    expect((await request(app).get('/api/reports?status=PENDING').set('Authorization', `Bearer ${adminToken}`)).body.data).toHaveLength(1);

    const queueBeforeReportMod = await request(app).get('/api/admin/moderation-queue').set('Authorization', `Bearer ${adminToken}`).expect(200);
    expect(queueBeforeReportMod.body.data.pendingReports[0].reporter).toEqual({ id: userRegister.body.data.user.id, fullName: 'Nguyễn Minh Quân' });

    const modReport = await request(app).patch(`/api/admin/reports/${reportId}/moderate`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'APPROVED' }).expect(200);
    expect(modReport.body.data.reporter).toEqual({ id: userRegister.body.data.user.id, fullName: 'Nguyễn Minh Quân' });
    const approvedReports = await request(app).get('/api/reports?status=APPROVED').expect(200);
    expect(approvedReports.body.data).toHaveLength(1);
    expect(approvedReports.body.data[0].reporter).toEqual({ id: userRegister.body.data.user.id, fullName: 'Nguyễn Minh Quân' });
    expect((await request(app).get('/api/reports?status=RESOLVED')).body.data).toHaveLength(0);

    const campaignResponse = await request(app).post('/api/campaigns').set('Authorization', `Bearer ${userToken}`).send({
      title: 'Dọn sạch kênh Hòa Quý', description: 'Thu gom rác nhựa dọc bờ kênh và phân loại tại nguồn.',
      startDate: '2027-01-10T00:00:00.000Z', endDate: '2027-01-10T03:00:00.000Z',
      locationName: 'Kênh Hòa Quý, Đà Nẵng', latitude: 16.0123, longitude: 108.2456,
      maxParticipants: 10, coverImageUrl: '/api/uploads/file/seed/campaign.svg', reportId
    }).expect(201);
    expect(campaignResponse.body.data.organizer).toEqual({ id: userRegister.body.data.user.id, fullName: 'Nguyễn Minh Quân' });
    const campaignId = campaignResponse.body.data.id as string;
    const modCampaign = await request(app).patch(`/api/admin/campaigns/${campaignId}/moderate`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'APPROVED' }).expect(200);
    expect(modCampaign.body.data.organizer).toEqual({ id: userRegister.body.data.user.id, fullName: 'Nguyễn Minh Quân' });
    expect((await request(app).get('/api/campaigns?status=APPROVED')).body.data).toHaveLength(1);
    expect((await request(app).get('/api/campaigns?status=COMPLETED')).body.data).toHaveLength(0);

    // Also verify creating a standalone campaign with reportId: null
    await request(app).post('/api/campaigns').set('Authorization', `Bearer ${userToken}`).send({
      title: 'Chiến dịch độc lập không gắn báo cáo', description: 'Thu gom rác khu vực công viên ven sông Hàn.',
      startDate: '2027-01-12T00:00:00.000Z', endDate: '2027-01-12T03:00:00.000Z',
      locationName: 'Công viên sông Hàn, Đà Nẵng', latitude: 16.0611, longitude: 108.2275,
      maxParticipants: 20, coverImageUrl: '/api/uploads/file/seed/campaign.svg', reportId: null
    }).expect(201);

    await request(app).post(`/api/campaigns/${campaignId}/join`).set('Authorization', `Bearer ${secondToken}`).expect(200).expect(({ body }) => expect(body.data).toEqual({ joined: true, participantsCount: 1 }));
    await request(app).post(`/api/campaigns/${campaignId}/join`).set('Authorization', `Bearer ${secondToken}`).expect(400);
    const detail = await request(app).get(`/api/campaigns/${campaignId}`).set('Authorization', `Bearer ${secondToken}`).expect(200);
    expect(detail.body.data.isJoined).toBe(true);
    expect(detail.body.data.participants).toHaveLength(1);
    await request(app).delete(`/api/campaigns/${campaignId}/leave`).set('Authorization', `Bearer ${secondToken}`).expect(200).expect(({ body }) => expect(body.data.participantsCount).toBe(0));
    await request(app).post(`/api/campaigns/${campaignId}/join`).set('Authorization', `Bearer ${secondToken}`).expect(200);

    const outcome = await request(app).post(`/api/campaigns/${campaignId}/outcome`).set('Authorization', `Bearer ${secondToken}`).send({
      summary: 'Đã thu gom nhiều túi rác và làm sạch toàn bộ đoạn kênh.', wasteCollectedKg: 24,
      beforeImageUrl: '/api/uploads/file/seed/before.svg', afterImageUrl: '/api/uploads/file/seed/after.svg'
    }).expect(201);
    expect(outcome.body.data.status).toBe('PENDING');
    await request(app).patch(`/api/admin/outcomes/${campaignId}/moderate`).set('Authorization', `Bearer ${adminToken}`).send({ status: 'VERIFIED', adminNote: 'Đã đối chiếu ảnh.' }).expect(200);

    const completedCampaign = await request(app).get(`/api/campaigns/${campaignId}`).expect(200);
    expect(completedCampaign.body.data.status).toBe('COMPLETED');
    expect(completedCampaign.body.data.outcome.status).toBe('VERIFIED');
    const resolvedReport = await request(app).get(`/api/reports/${reportId}`).expect(200);
    expect(resolvedReport.body.data.status).toBe('RESOLVED');
    const stats = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${adminToken}`).expect(200);
    expect(stats.body.data).toMatchObject({ totalReports: 1, resolvedReports: 1, totalCampaigns: 2, pendingCampaigns: 1, pendingOutcomes: 0, totalParticipants: 1 });

    const activities = await request(app).get('/api/users/me/activities').set('Authorization', `Bearer ${secondToken}`).expect(200);
    expect(activities.body.data.joinedCampaigns).toHaveLength(1);
    expect(activities.body.data.joinedCampaigns[0].id).toBe(campaignId);
  });

  it('protects admin moderation and validates report input', async () => {
    const guestAttempt = await request(app).get('/api/admin/stats').expect(401);
    expect(guestAttempt.body.error.code).toBe('UNAUTHORIZED');
    const user = await request(app).post('/api/auth/register').send({ fullName: 'Test User', email: 'test@example.com', password: 'Password123' }).expect(201);
    const forbidden = await request(app).get('/api/admin/stats').set('Authorization', `Bearer ${user.body.data.token}`).expect(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN');
    await request(app).post('/api/reports').set('Authorization', `Bearer ${user.body.data.token}`).send({ title: 'x' }).expect(400);
  });

  it('uploads an image to OCS and returns a public proxy URL with 302 redirect and CORS header', async () => {
    const user = await request(app).post('/api/auth/register').send({ fullName: 'Uploader User', email: 'upload@example.com', password: 'Password123' }).expect(201);
    const result = await request(app).post('/api/uploads/image').set('Authorization', `Bearer ${user.body.data.token}`).attach('file', Buffer.from('test-image'), { filename: 'sample.png', contentType: 'image/png' }).expect(201);
    expect(result.body.data.key).toMatch(/^images\//);
    expect(result.body.data.url).toContain('/api/uploads/file/');

    const proxyRes = await request(app).get(result.body.data.url).set('Origin', 'http://localhost:5173').expect(302);
    expect(proxyRes.headers.location).toBe(`https://storage.example/${result.body.data.key}`);
    expect(proxyRes.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
