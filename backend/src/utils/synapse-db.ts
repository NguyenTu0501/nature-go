import { natureDb } from '../config/synapse.js';

export type DbRecord = Record<string, unknown>;

export function unwrapDocument(value: unknown): DbRecord | null {
  if (!value || typeof value !== 'object') return null;
  const document = value as { id?: unknown; data?: unknown; object?: unknown } & DbRecord;
  const payload = document.object ?? document.data;
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
    return { ...(payload as DbRecord), ...(typeof document.id === 'string' ? { id: document.id } : {}) };
  }
  return document;
}

export async function getRecord(collection: string, id: string): Promise<DbRecord | null> {
  try { return unwrapDocument(await natureDb.getDocument(collection, id)); }
  catch (error) {
    if (statusOf(error) === 404 || codeOf(error).includes('not_found')) return null;
    throw error;
  }
}

export async function queryRecords(collection: string, where?: Record<string, unknown>): Promise<DbRecord[]> {
  const page = await natureDb.queryDocuments(collection, { ...(where ? { where } : {}), limit: 500 });
  return page.items.map(item => unwrapDocument(item)).filter((item): item is DbRecord => item !== null);
}

export function statusOf(error: unknown): number {
  return error && typeof error === 'object' && 'status' in error ? Number((error as { status: unknown }).status) || 0 : 0;
}

export function codeOf(error: unknown): string {
  return error && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code).toLowerCase() : '';
}

export function isDuplicateError(error: unknown): boolean {
  return statusOf(error) === 409 || codeOf(error).includes('exists') || codeOf(error).includes('duplicate');
}

export function httpError(status: number, message: string): Error & { status: number } {
  return Object.assign(new Error(message), { status });
}

export function formatReport(row: DbRecord): DbRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    severity: row.severity,
    status: row.status,
    latitude: row.latitude,
    longitude: row.longitude,
    address: row.address,
    imageUrl: row.imageUrl,
    reporter: row.reporter ?? { id: row.reporterId, fullName: row.reporterName },
    createdAt: row.createdAt,
    ...(row.adminNote ? { adminNote: row.adminNote } : {})
  };
}

export function formatCampaign(row: DbRecord): DbRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    startDate: row.startDate,
    endDate: row.endDate,
    locationName: row.locationName,
    latitude: row.latitude,
    longitude: row.longitude,
    maxParticipants: row.maxParticipants,
    participantsCount: Math.max(0, Number(row.participantsCount) || 0),
    coverImageUrl: row.coverImageUrl ?? null,
    reportId: row.reportId ?? null,
    organizer: row.organizer ?? { id: row.organizerId, fullName: row.organizerName },
    createdAt: row.createdAt,
    ...(row.adminNote ? { adminNote: row.adminNote } : {})
  };
}
