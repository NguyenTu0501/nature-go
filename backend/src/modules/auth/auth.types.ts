export type UserRole = 'USER' | 'ADMIN';
export interface UserRecord extends Record<string, unknown> {
  id: string; fullName: string; email: string; passwordHash: string; role: UserRole;
  avatarUrl: string | null; bio: string | null; createdAt: string; updatedAt: string;
}
export type PublicUser = Omit<UserRecord, 'passwordHash' | 'updatedAt'>;
