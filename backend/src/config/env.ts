import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z
    .string()
    .default('5000')
    .transform((val) => Number.parseInt(val, 10))
    .refine((val) => Number.isFinite(val) && val > 0 && val < 65536, {
      message: 'PORT must be a valid TCP port number',
    }),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z
    .string()
    .default('900000')
    .transform((val) => Number.parseInt(val, 10))
    .refine((val) => Number.isFinite(val) && val > 0, {
      message: 'RATE_LIMIT_WINDOW_MS must be a positive integer',
    }),
  RATE_LIMIT_MAX_REQUESTS: z
    .string()
    .default('100')
    .transform((val) => Number.parseInt(val, 10))
    .refine((val) => Number.isFinite(val) && val > 0, {
      message: 'RATE_LIMIT_MAX_REQUESTS must be a positive integer',
    }),
  FIREBASE_PROJECT_ID: z.string().optional(),
  FIREBASE_CLIENT_EMAIL: z.string().optional(),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  isFirebaseConfigured: Boolean(
    parsed.data.FIREBASE_PROJECT_ID &&
      parsed.data.FIREBASE_CLIENT_EMAIL &&
      parsed.data.FIREBASE_PRIVATE_KEY
  ),
} as const;
