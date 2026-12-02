import type { ErrorRequestHandler, RequestHandler } from 'express';
import { logger } from '../config/logger.js';

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Không tìm thấy tài nguyên' } });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  logger.error({ err: error }, 'Request failed');
  const status = error?.code === 'LIMIT_FILE_SIZE' ? 413 : Number(error?.status) || 500;
  const message = status === 413 ? 'Ảnh vượt quá giới hạn 5MB' : status >= 500 ? 'Đã xảy ra lỗi máy chủ' : error.message;
  const code = status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' : status === 404 ? 'NOT_FOUND' : status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST';
  res.status(status).json({ success: false, error: { code, message } });
};
