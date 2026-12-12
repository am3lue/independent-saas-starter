import { z } from 'zod';

const envSchema = z.object({
  // App
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  APP_URL: z.string().url().default('http://localhost:5173'),
  API_URL: z.string().url().default('http://localhost:3000'),
  
  // Database (Turso)
  TURSO_DATABASE_URL: z.string().url().startsWith('libsql://'),
  TURSO_AUTH_TOKEN: z.string().min(1),
  
  // Auth
  JWT_PRIVATE_KEY: z.string().min(1),
  JWT_PUBLIC_KEY: z.string().min(1),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL: z.string().default('30d'),
  SESSION_SECRET: z.string().min(32),
  
  // Email (Resend)
  RESEND_API_KEY: z.string().startsWith('re_').optional(),
  EMAIL_FROM: z.string().email().default('noreply@minza.io'),
  EMAIL_REPLY_TO: z.string().email().default('support@minza.io'),
  
  // Real-time (Pusher)
  PUSHER_APP_ID: z.string().optional(),
  PUSHER_KEY: z.string().optional(),
  PUSHER_SECRET: z.string().optional(),
  PUSHER_CLUSTER: z.string().optional(),
  
  // Payments (Stripe)
  STRIPE_SECRET_KEY: z.string().startsWith('sk_').optional(),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_').optional(),
  STRIPE_PUBLISHABLE_KEY: z.string().startsWith('pk_').optional(),
  
  // Storage (S3-compatible)
  AWS_S3_BUCKET: z.string().optional(),
  AWS_S3_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  
  // Feature Flags
  ENABLE_DEMO_MODE: z.coerce.boolean().default(true),
  ENABLE_LEARNING: z.coerce.boolean().default(true),
  ENABLE_MESSAGING: z.coerce.boolean().default(true),
  ENABLE_API_KEYS: z.coerce.boolean().default(true),
  
  // Build
  VITE_API_URL: z.string().url().optional(),
  VITE_APP_URL: z.string().url().optional(),
  VITE_PUSHER_KEY: z.string().optional(),
  VITE_STRIPE_PUBLISHABLE_KEY: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

let cachedEnv: Env | null = null;

export function getEnv(): Env {
  if (cachedEnv) return cachedEnv;
  
  // Guard so importing this module in a browser (where `process` is absent)
  // cannot crash; server code still validates the real environment.
  const source =
    (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

  const result = envSchema.safeParse(source);
  
  if (!result.success) {
    const errors = result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${errors}`);
  }
  
  cachedEnv = result.data;
  return cachedEnv;
}

export function validateEnv(): void {
  getEnv(); // Throws if invalid
}

export const env = getEnv();
