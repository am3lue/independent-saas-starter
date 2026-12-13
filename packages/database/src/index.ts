import { config } from 'dotenv';
config({ path: '../../.env' });

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as coreSchema from './schema/core';
import * as commerceSchema from './schema/commerce';
import * as apiKeysSchema from './schema/api-keys';
import * as messagingSchema from './schema/messaging';

export const schema = {
  ...coreSchema,
  ...commerceSchema,
  ...apiKeysSchema,
  ...messagingSchema,
};

export type Schema = typeof schema;

let dbInstance: ReturnType<typeof drizzle<Schema>> | null = null;

function createLibsqlClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error('TURSO_DATABASE_URL is not set');
  }

  // Use HTTP client for libsql:// and https:// URLs (production)
  // Use standard client for file: URLs (local development)
  if (url.startsWith('libsql://') || url.startsWith('https://') || url.startsWith('http://')) {
    const { createClient: createHttpClient } = require('@libsql/client/http');
    return createHttpClient({ url, authToken });
  }
  return createClient({ url, authToken });
}

export function createDbClient() {
  const client = createLibsqlClient();
  return drizzle(client, { schema });
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = createDbClient();
  }
  return dbInstance;
}

export const db = getDb();

export * from './schema/core';
export * from './schema/commerce';
export * from './schema/api-keys';
export * from './schema/messaging';
