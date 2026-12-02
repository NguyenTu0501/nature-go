import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { env } from '../../config/env.js';
import { natureDb } from '../../config/synapse.js';
import type { PublicUser, UserRecord, UserRole } from './auth.types.js';

type DbDoc<T> = T | { id?: string; data?: T; document?: T };
const unwrap = <T>(value: DbDoc<T>): T => {
  if (value && typeof value === 'object' && 'data' in value && value.data) return { ...(value.data as object), ...('id' in value && value.id ? { id: value.id } : {}) } as T;
  if (value && typeof value === 'object' && 'document' in value && value.document) return { ...(value.document as object), ...('id' in value && value.id ? { id: value.id } : {}) } as T;
  return value as T;
};
const asPublic = ({ passwordHash: _secret, updatedAt: _updated, ...user }: UserRecord): PublicUser => user;
const tokenFor = (user: UserRecord): string => jwt.sign({ id: user.id, role: user.role, fullName: user.fullName, email: user.email }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });

export async function findUser(id: string): Promise<UserRecord | null> {
  try { return unwrap(await natureDb.getDocument('users', id) as DbDoc<UserRecord>); }
  catch { return null; }
}

async function findByEmail(email: string): Promise<UserRecord | null> {
  const result = await natureDb.queryDocuments('users', { where: { email: { eq: email } }, limit: 1 }) as { documents?: DbDoc<UserRecord>[]; data?: DbDoc<UserRecord>[]; results?: DbDoc<UserRecord>[]; items?: DbDoc<UserRecord>[] };
  const rows = Array.isArray(result) ? result as unknown as DbDoc<UserRecord>[] : result.documents ?? result.data ?? result.results ?? result.items ?? [];
  return rows.length ? unwrap(rows[0]!) : null;
}

export async function register(input: { fullName: string; email: string; password: string }) {
  if (await findByEmail(input.email.toLowerCase())) throw Object.assign(new Error('Email này đã được đăng ký'), { status: 409 });
  const now = new Date().toISOString();
  const user: UserRecord = { id: `usr_${randomUUID().replaceAll('-', '')}`, fullName: input.fullName.trim(), email: input.email.toLowerCase(), passwordHash: await bcrypt.hash(input.password, 10), role: 'USER', avatarUrl: null, bio: null, createdAt: now, updatedAt: now };
  await natureDb.createDocument('users', { id: user.id, data: user });
  return { token: tokenFor(user), user: asPublic(user) };
}

export async function login(input: { email: string; password: string }) {
  const user = await findByEmail(input.email.toLowerCase());
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) throw Object.assign(new Error('Email hoặc mật khẩu không đúng'), { status: 401 });
  return { token: tokenFor(user), user: asPublic(user) };
}

export async function updateUser(id: string, input: { fullName?: string; avatarUrl?: string | null; bio?: string | null }) {
  const user = await findUser(id);
  if (!user) throw Object.assign(new Error('Không tìm thấy tài khoản'), { status: 404 });
  const updated = { ...user, ...input, updatedAt: new Date().toISOString() };
  await natureDb.updateDocument('users', id, { data: input });
  return asPublic(updated);
}

export async function getActivities(id: string) {
  const [reportsResult, participantsResult] = await Promise.all([
    natureDb.queryDocuments('pollution_reports', { where: { reporterId: { eq: id } }, orderBy: [{ field: 'createdAt', direction: 'desc' }], limit: 100 }),
    natureDb.queryDocuments('campaign_participants', { where: { userId: { eq: id } }, orderBy: [{ field: 'joinedAt', direction: 'desc' }], limit: 100 })
  ]) as [{ documents?: Array<{id?: string; data?: Record<string, unknown>}>; data?: Array<Record<string, unknown>>; items?: Array<{id?: string; data?: Record<string, unknown>}> }, { documents?: Array<{id?: string; data?: Record<string, unknown>}>; data?: Array<Record<string, unknown>>; items?: Array<{id?: string; data?: Record<string, unknown>}> }];
  const reportsRaw = (reportsResult.documents ?? reportsResult.data ?? reportsResult.items ?? []).map(row => {
    const value = row as { id?: string; data?: Record<string, unknown> } & Record<string, unknown>;
    return value.data ? { id: value.id ?? value.data.id, ...value.data } : value;
  });
  const joined = (participantsResult.documents ?? participantsResult.data ?? participantsResult.items ?? []).map(row => {
    const value = row as { data?: Record<string, unknown> } & Record<string, unknown>;
    return value.data ?? value;
  });
  const joinedCampaigns = await Promise.all(joined.map(async (row) => {
    try { return unwrap(await natureDb.getDocument('cleanup_campaigns', String(row.campaignId)) as DbDoc<Record<string, unknown>>); } catch { return null; }
  }));
  return {
    reports: reportsRaw.map(row => {
      const item = row as Record<string, unknown>;
      return { id: item.id, title: item.title, severity: item.severity, status: item.status, address: item.address, imageUrl: item.imageUrl, createdAt: item.createdAt };
    }),
    joinedCampaigns: joinedCampaigns.filter((campaign): campaign is Record<string, unknown> => Boolean(campaign)).map(campaign => ({
      id: campaign.id, title: campaign.title, status: campaign.status, startDate: campaign.startDate, locationName: campaign.locationName,
      participantsCount: campaign.participantsCount, maxParticipants: campaign.maxParticipants
    }))
  };
}

export type { PublicUser, UserRole };
