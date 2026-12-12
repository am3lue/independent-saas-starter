import { config } from 'dotenv';
config({ path: '../../.env' });

import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import * as coreSchema from './schema/core';
import * as commerceSchema from './schema/commerce';
import * as apiKeysSchema from './schema/api-keys';
import * as messagingSchema from './schema/messaging';
import * as learningSchema from './schema/learning';

export const schema = {
  ...coreSchema,
  ...commerceSchema,
  ...apiKeysSchema,
  ...messagingSchema,
  ...learningSchema,
};

export type Schema = typeof schema;

let dbInstance: ReturnType<typeof drizzle<Schema>> | null = null;

export function createDbClient() {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    throw new Error('TURSO_DATABASE_URL is not set');
  }

  const client = createClient({ url, authToken });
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
export * from './schema/learning';