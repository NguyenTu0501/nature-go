import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).optional(),
  JWT_SECRET: z.string().min(16).default('change-me-nature-go-secret-key'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  SYNAPSEONE_BASE_URL: z.string().url().default('https://api.synapseone.space'),
  SYNAPSEONE_API_KEY: z.string().default(''),
  SYNAPSEONE_BASE_DB: z.string().default('nature-go'),
  SYNAPSEONE_OCS_BUCKET: z.string().default('nature-go-images')
});

export const env = envSchema.parse(process.env);
