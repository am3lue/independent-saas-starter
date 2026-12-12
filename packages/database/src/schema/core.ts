import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text('email').unique().notNull(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).default(false),
  passwordHash: text('password_hash').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  avatarUrl: text('avatar_url'),
  phone: text('phone'),
  timezone: text('timezone').default('UTC'),
  locale: text('locale').default('en'),
  status: text('status', { enum: ['active', 'suspended', 'pending', 'deleted'] }).default('active'),
  twoFactorEnabled: integer('two_factor_enabled', { mode: 'boolean' }).default(false),
  twoFactorSecret: text('two_factor_secret'),
  backupCodes: text('backup_codes', { mode: 'json' }),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
}, (table) => ({
  emailIdx: uniqueIndex('idx_users_email').on(table.email),
  statusIdx: index('idx_users_status').on(table.status),
}));

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').unique().notNull(),
  refreshTokenHash: text('refresh_token_hash').unique(),
  deviceInfo: text('device_info', { mode: 'json' }),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  refreshExpiresAt: integer('refresh_expires_at', { mode: 'timestamp' }),
  revokedAt: integer('revoked_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdIdx: index('idx_sessions_user_id').on(table.userId),
  tokenHashIdx: uniqueIndex('idx_sessions_token_hash').on(table.tokenHash),
  expiresAtIdx: index('idx_sessions_expires_at').on(table.expiresAt),
}));

export const roles = sqliteTable('roles', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').unique().notNull(),
  displayName: text('display_name').notNull(),
  description: text('description'),
  isSystem: integer('is_system', { mode: 'boolean' }).default(true),
  priority: integer('priority').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const permissions = sqliteTable('permissions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name').unique().notNull(),
  resource: text('resource').notNull(),
  action: text('action').notNull(),
  description: text('description'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const rolePermissions = sqliteTable('role_permissions', {
  roleId: text('role_id').notNull().references(() => roles.id, { onDelete: 'cascade' }),
  permissionId: text('permission_id').notNull().references(() => permissions.id, { onDelete: 'cascade' }),
}, (table) => ({
  pk: { primaryKey: [table.roleId, table.permissionId] },
}));

export const userRoles = sqliteTable('user_roles', {
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  roleId: text('role_id').notNull().references(() => roles.id, { onDelete: 'cascade' }),
  assignedBy: text('assigned_by').references(() => users.id),
  assignedAt: integer('assigned_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  expiresAt: integer('expires_at', { mode: 'timestamp' }),
}, (table) => ({
  pk: { primaryKey: [table.userId, table.roleId] },
  userIdIdx: index('idx_user_roles_user_id').on(table.userId),
  roleIdIdx: index('idx_user_roles_role_id').on(table.roleId),
}));

export const employees = sqliteTable('employees', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').unique().notNull().references(() => users.id, { onDelete: 'cascade' }),
  employeeId: text('employee_id').unique().notNull(),
  department: text('department'),
  position: text('position'),
  managerId: text('manager_id').references(() => employees.id),
  hireDate: integer('hire_date', { mode: 'timestamp' }),
  terminationDate: integer('termination_date', { mode: 'timestamp' }),
  status: text('status', { enum: ['active', 'inactive', 'terminated'] }).default('active'),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  managerIdIdx: index('idx_employees_manager_id').on(table.managerId),
  statusIdx: index('idx_employees_status').on(table.status),
}));

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').unique().references(() => users.id, { onDelete: 'set null' }),
  clientId: text('client_id').unique().notNull(),
  companyName: text('company_name'),
  taxId: text('tax_id'),
  billingAddress: text('billing_address', { mode: 'json' }),
  shippingAddress: text('shipping_address', { mode: 'json' }),
  assignedManagerId: text('assigned_manager_id').references(() => employees.id),
  status: text('status', { enum: ['active', 'suspended', 'pending', 'archived'] }).default('active'),
  source: text('source'),
  tags: text('tags', { mode: 'json' }),
  internalNotes: text('internal_notes'),
  isDemo: integer('is_demo', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  assignedManagerIdx: index('idx_clients_assigned_manager').on(table.assignedManagerId),
  statusIdx: index('idx_clients_status').on(table.status),
  isDemoIdx: index('idx_clients_is_demo').on(table.isDemo),
}));

export const auditLogs = sqliteTable('audit_logs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  actorId: text('actor_id').references(() => users.id),
  actorType: text('actor_type', { enum: ['user', 'system', 'api'] }),
  action: text('action').notNull(),
  resourceType: text('resource_type').notNull(),
  resourceId: text('resource_id'),
  oldValues: text('old_values', { mode: 'json' }),
  newValues: text('new_values', { mode: 'json' }),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  actorIdIdx: index('idx_audit_logs_actor_id').on(table.actorId),
  resourceIdx: index('idx_audit_logs_resource').on(table.resourceType, table.resourceId),
  createdAtIdx: index('idx_audit_logs_created_at').on(table.createdAt),
}));

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
export type Role = typeof roles.$inferSelect;
export type Permission = typeof permissions.$inferSelect;
export type Employee = typeof employees.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;