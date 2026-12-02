import type { RequestHandler } from 'express';
import type { UserRole } from '../modules/auth/auth.types.js';

export const requireRole = (...roles: UserRole[]): RequestHandler => (req, res, next) => {
  if (!req.user) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Vui lòng đăng nhập' } });
    return;
  }
  if (!roles.includes(req.user.role)) {
    res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này' } });
    return;
  }
  next();
};
