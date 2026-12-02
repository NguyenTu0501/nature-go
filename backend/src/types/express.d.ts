import type { UserRole } from '../modules/auth/auth.types.js';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: UserRole; fullName: string; email: string };
    }
  }
}

export {};
