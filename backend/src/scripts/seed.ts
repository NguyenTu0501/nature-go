import bcrypt from 'bcryptjs';
import { natureDb, synapse, ocsBucket } from '../config/synapse.js';
import { logger } from '../config/logger.js';

const collections = ['users', 'pollution_reports', 'cleanup_campaigns', 'campaign_participants', 'cleanup_outcomes'];
const isAlreadyExists = (error: unknown) => {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  const status = error && typeof error === 'object' && 'status' in error ? Number((error as { status: unknown }).status) : 0;
  return status === 409 || message.includes('already exists') || message.includes('document_exists') || message.includes('database_exists') || message.includes('collection_exists') || message.includes('bucket_exists');
};
const exists = async (collection: string, id: string): Promise<boolean> => {
  try { await natureDb.getDocument(collection, id); return true; } catch { return false; }
};
const createOnce = async (collection: string, id: string, data: Record<string, unknown>) => {
  if (!(await exists(collection, id))) await natureDb.createDocument(collection, { id, data });
};
const sampleImage = (label: string) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480"><rect width="800" height="480" fill="#dff3e8"/><circle cx="660" cy="90" r="48" fill="#ffd87a"/><path d="M0 245 Q180 190 350 245 T800 225 V480 H0Z" fill="#58b8aa"/><path d="M0 310 Q180 275 380 320 T800 290 V480 H0Z" fill="#2b8378"/><path d="M0 355 Q210 310 410 365 T800 345 V480 H0Z" fill="#f0d6a5"/><path d="M100 210 160 110 220 210M150 210 230 80 310 210M500 215 570 105 640 215" fill="#72a87d"/><rect x="330" y="295" width="58" height="78" rx="8" fill="#f5f7f2" transform="rotate(-8 330 295)"/><path d="M326 292h68M339 283h42" stroke="#356c58" stroke-width="8"/><rect x="485" y="350" width="33" height="48" rx="5" fill="#ffd87a" transform="rotate(12 485 350)"/><path d="M488 350h26M496 344h12" stroke="#987638" stroke-width="5"/><text x="40" y="435" fill="#173d32" font-family="Arial,sans-serif" font-size="25" font-weight="700">Nature GO · ${label}</text></svg>`, 'utf8');

async function seed() {
  const dbName = process.env.SYNAPSEONE_BASE_DB || 'nature-go';
  try { await synapse.base.createDatabase({ name: dbName, description: 'Nature GO MVP' }); }
  catch (error) { if (!isAlreadyExists(error)) throw error; logger.info({ err: error }, 'Database already exists'); }
  for (const name of collections) {
    try { await natureDb.createCollection({ name }); }
    catch (error) { if (!isAlreadyExists(error)) throw error; logger.info({ collection: name }, 'Collection already exists'); }
  }
  try { await synapse.ocs.createBucket(ocsBucket, { quotaBytes: 1073741824 }); }
  catch (error) { if (!isAlreadyExists(error)) throw error; logger.info({ err: error }, 'Bucket already exists'); }

  const now = new Date().toISOString();
  const users = [
    { id: 'usr_admin_01', fullName: 'Quản Trị Viên Nature GO', email: 'admin@naturego.vn', password: 'Admin@123', role: 'ADMIN', bio: 'Điều phối viên cộng đồng xanh Đà Nẵng' },
    { id: 'usr_user_01', fullName: 'Nguyễn Minh Quân', email: 'user1@naturego.vn', password: 'User@123', role: 'USER', bio: 'Tình nguyện viên môi trường' },
    { id: 'usr_user_02', fullName: 'Trần Thu Hà', email: 'user2@naturego.vn', password: 'User@123', role: 'USER', bio: 'Cùng xây dựng Đà Nẵng xanh' }
  ];
  for (const user of users) await createOnce('users', user.id, { id: user.id, fullName: user.fullName, email: user.email, passwordHash: await bcrypt.hash(user.password, 10), role: user.role, avatarUrl: null, bio: user.bio, createdAt: now, updatedAt: now });

  const sampleImages = ['report-1', 'report-2', 'report-3', 'report-4', 'campaign-1', 'campaign-2', 'before-1', 'after-1'];
  for (const name of sampleImages) {
    const key = `seed/${name}.svg`;
    await synapse.ocs.putObject(ocsBucket, key, sampleImage(name), { contentType: 'image/svg+xml' });
  }
  const image = (name: string) => `/api/uploads/file/seed/${name}.svg`;
  const reports = [
    { id: 'rep_01', title: 'Rác thải nhựa ven bãi biển Mỹ Khê', description: 'Rác nhựa dạt vào bờ biển, cần thu gom và phân loại.', severity: 'HIGH', status: 'APPROVED', latitude: 16.0678, longitude: 108.2461, address: 'Bãi biển Mỹ Khê, Sơn Trà, Đà Nẵng', imageUrl: image('report-1'), reporterId: 'usr_user_01', reporterName: 'Nguyễn Minh Quân' },
    { id: 'rep_02', title: 'Rác tồn đọng bên kênh Hòa Quý', description: 'Nhiều túi nilon và phế thải dọc bờ kênh.', severity: 'CRITICAL', status: 'RESOLVED', latitude: 16.0123, longitude: 108.2456, address: 'Phường Hòa Quý, Ngũ Hành Sơn, Đà Nẵng', imageUrl: image('report-2'), reporterId: 'usr_user_02', reporterName: 'Trần Thu Hà' },
    { id: 'rep_03', title: 'Điểm tập kết rác tự phát Sơn Trà', description: 'Rác sinh hoạt chưa được thu gom đúng nơi quy định.', severity: 'MEDIUM', status: 'PENDING', latitude: 16.1152, longitude: 108.2741, address: 'Bán đảo Sơn Trà, Đà Nẵng', imageUrl: image('report-3'), reporterId: 'usr_user_01', reporterName: 'Nguyễn Minh Quân' },
    { id: 'rep_04', title: 'Rác quanh khu vực chân Cầu Rồng', description: 'Vỏ hộp và chai nhựa quanh bờ sông Hàn.', severity: 'LOW', status: 'APPROVED', latitude: 16.0611, longitude: 108.2275, address: 'Cầu Rồng, Hải Châu, Đà Nẵng', imageUrl: image('report-4'), reporterId: 'usr_user_02', reporterName: 'Trần Thu Hà' }
  ];
  for (const report of reports) await createOnce('pollution_reports', report.id, { ...report, adminNote: null, createdAt: now, updatedAt: now });

  const campaigns = [
    { id: 'cmp_01', title: 'Chủ nhật xanh: Làm sạch kênh Hòa Quý', description: 'Thu gom, phân loại rác và khơi thông bờ kênh.', status: 'APPROVED', startDate: '2026-12-06T00:00:00.000Z', endDate: '2026-12-06T03:30:00.000Z', locationName: 'Bờ kênh Hòa Quý, Ngũ Hành Sơn, Đà Nẵng', latitude: 16.0123, longitude: 108.2456, maxParticipants: 30, participantsCount: 1, coverImageUrl: image('campaign-1'), reportId: 'rep_02', organizerId: 'usr_user_01', organizerName: 'Nguyễn Minh Quân' },
    { id: 'cmp_02', title: 'Dọn sạch bờ biển Mỹ Khê', description: 'Thu gom rác nhựa dọc bãi biển và phân loại tại nguồn.', status: 'COMPLETED', startDate: '2026-11-20T00:00:00.000Z', endDate: '2026-11-20T03:00:00.000Z', locationName: 'Bãi biển Mỹ Khê, Đà Nẵng', latitude: 16.0678, longitude: 108.2461, maxParticipants: 40, participantsCount: 2, coverImageUrl: image('campaign-2'), reportId: 'rep_01', organizerId: 'usr_user_02', organizerName: 'Trần Thu Hà' }
  ];
  for (const campaign of campaigns) await createOnce('cleanup_campaigns', campaign.id, { ...campaign, adminNote: null, createdAt: now, updatedAt: now });
  await createOnce('campaign_participants', 'cmp_01_usr_user_01', { id: 'cmp_01_usr_user_01', campaignId: 'cmp_01', campaignTitle: campaigns[0]!.title, userId: 'usr_user_01', userFullName: 'Nguyễn Minh Quân', userAvatarUrl: null, joinedAt: now });
  await createOnce('cleanup_outcomes', 'cmp_02', { id: 'cmp_02', campaignId: 'cmp_02', campaignTitle: campaigns[1]!.title, reportId: 'rep_01', summary: 'Đã thu gom rác nhựa và làm sạch đoạn bờ biển.', wasteCollectedKg: 38, beforeImageUrl: image('before-1'), afterImageUrl: image('after-1'), status: 'VERIFIED', submittedById: 'usr_user_02', submittedByName: 'Trần Thu Hà', adminNote: null, createdAt: now, updatedAt: now });
  logger.info({ collections: collections.length, reports: reports.length, campaigns: campaigns.length }, 'Nature GO sample data seeded');
}

seed().catch(error => { logger.error({ err: error }, 'Seed failed'); process.exitCode = 1; });
