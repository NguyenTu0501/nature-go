import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const server = app.listen(env.PORT, () => logger.info({ port: env.PORT }, 'Nature GO API listening'));
const shutdown = (signal: string) => {
  logger.info({ signal }, 'Shutting down server');
  server.close(() => process.exit(0));
};
process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
