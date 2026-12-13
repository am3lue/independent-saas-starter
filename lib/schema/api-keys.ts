import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { clients, users } from './core';

export const apiKeys = sqliteTable('api_keys', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  clientId: text('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  keyPrefix: text('key_prefix').notNull(),
  keyHash: text('key_hash').unique().notNull(),
  scopes: text('scopes', { mode: 'json' }).notNull(),
  rateLimitPerMinute: integer('rate_limit_per_minute').default(60),
  rateLimitPerDay: integer('rate_limit_per_day').default(10000),
  expiresAt: integer('expires_at', { mode: 'timestamp' }),
  lastUsedAt: integer('last_used_at', { mode: 'timestamp' }),
  lastUsedIp: text('last_used_ip'),
  revokedAt: integer('revoked_at', { mode: 'timestamp' }),
  revokedReason: text('revoked_reason'),
  createdBy: text('created_by').references(() => users.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  clientIdIdx: index('idx_api_keys_client_id').on(table.clientId),
  keyHashIdx: uniqueIndex('idx_api_keys_key_hash').on(table.keyHash),
  revokedAtIdx: index('idx_api_keys_revoked_at').on(table.revokedAt),
}));

export const apiUsage = sqliteTable('api_usage', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  apiKeyId: text('api_key_id').notNull().references(() => apiKeys.id, { onDelete: 'cascade' }),
  endpoint: text('endpoint').notNull(),
  method: text('method').notNull(),
  statusCode: integer('status_code'),
  responseTimeMs: integer('response_time_ms'),
  requestSizeBytes: integer('request_size_bytes'),
  responseSizeBytes: integer('response_size_bytes'),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  errorMessage: text('error_message'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  apiKeyIdIdx: index('idx_api_usage_api_key_id').on(table.apiKeyId),
  createdAtIdx: index('idx_api_usage_created_at').on(table.createdAt),
  endpointIdx: index('idx_api_usage_endpoint').on(table.endpoint),
}));

export type ApiKey = typeof apiKeys.$inferSelect;
export type NewApiKey = typeof apiKeys.$inferInsert;
export type ApiUsage = typeof apiUsage.$inferSelect;