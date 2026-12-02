import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const optionalAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as Express.Request['user'];
      if (payload) req.user = payload;
    } catch { /* Invalid optional credentials are treated as guest. */ }
  }
  next();
};

export const requireAuth: RequestHandler = (req, res, next) => {
  optionalAuth(req, res, () => {
    if (!req.user) {
      res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Vui lòng đăng nhập' } });
      return;
    }
    next();
  });
};
