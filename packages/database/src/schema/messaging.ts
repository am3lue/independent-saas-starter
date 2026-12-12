import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users, clients, employees } from './core';

export const conversations = sqliteTable('conversations', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  type: text('type', { enum: ['direct', 'group', 'support', 'announcement'] }).notNull(),
  subject: text('subject'),
  createdBy: text('created_by').references(() => users.id),
  isArchived: integer('is_archived', { mode: 'boolean' }).default(false),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const conversationParticipants = sqliteTable('conversation_participants', {
  conversationId: text('conversation_id').notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['owner', 'admin', 'member'] }).default('member'),
  joinedAt: integer('joined_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  leftAt: integer('left_at', { mode: 'timestamp' }),
  lastReadAt: integer('last_read_at', { mode: 'timestamp' }),
  isMuted: integer('is_muted', { mode: 'boolean' }).default(false),
}, (table) => ({
  pk: { primaryKey: [table.conversationId, table.userId] },
  userIdIdx: index('idx_conversation_participants_user_id').on(table.userId),
}));

export const messages = sqliteTable('messages', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  conversationId: text('conversation_id').notNull().references(() => conversations.id, { onDelete: 'cascade' }),
  senderId: text('sender_id').notNull().references(() => users.id),
  content: text('content').notNull(),
  contentType: text('content_type', { enum: ['text', 'html', 'markdown', 'system'] }).default('text'),
  replyToId: text('reply_to_id').references(() => messages.id),
  metadata: text('metadata', { mode: 'json' }),
  editedAt: integer('edited_at', { mode: 'timestamp' }),
  deletedAt: integer('deleted_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  conversationIdIdx: index('idx_messages_conversation_id').on(table.conversationId),
  senderIdIdx: index('idx_messages_sender_id').on(table.senderId),
  createdAtIdx: index('idx_messages_created_at').on(table.createdAt),
}));

export const messageReads = sqliteTable('message_reads', {
  messageId: text('message_id').notNull().references(() => messages.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  readAt: integer('read_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  pk: { primaryKey: [table.messageId, table.userId] },
}));

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  title: text('title').notNull(),
  body: text('body'),
  actionUrl: text('action_url'),
  actionLabel: text('action_label'),
  isRead: integer('is_read', { mode: 'boolean' }).default(false),
  readAt: integer('read_at', { mode: 'timestamp' }),
  metadata: text('metadata', { mode: 'json' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdIdx: index('idx_notifications_user_id').on(table.userId),
  isReadIdx: index('idx_notifications_is_read').on(table.isRead),
  createdAtIdx: index('idx_notifications_created_at').on(table.createdAt),
}));

export const emailLogs = sqliteTable('email_logs', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  toEmail: text('to_email').notNull(),
  toName: text('to_name'),
  fromEmail: text('from_email').notNull(),
  fromName: text('from_name'),
  subject: text('subject').notNull(),
  templateName: text('template_name'),
  templateData: text('template_data', { mode: 'json' }),
  status: text('status', { 
    enum: ['queued', 'sent', 'delivered', 'bounced', 'failed', 'opened', 'clicked'] 
  }).notNull(),
  provider: text('provider'),
  providerMessageId: text('provider_message_id'),
  errorMessage: text('error_message'),
  sentAt: integer('sent_at', { mode: 'timestamp' }),
  deliveredAt: integer('delivered_at', { mode: 'timestamp' }),
  openedAt: integer('opened_at', { mode: 'timestamp' }),
  clickedAt: integer('clicked_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  toEmailIdx: index('idx_email_logs_to_email').on(table.toEmail),
  statusIdx: index('idx_email_logs_status').on(table.status),
  createdAtIdx: index('idx_email_logs_created_at').on(table.createdAt),
}));

export const supportTickets = sqliteTable('support_tickets', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  ticketNumber: text('ticket_number').unique().notNull(),
  clientId: text('client_id').notNull().references(() => clients.id),
  assignedAgentId: text('assigned_agent_id').references(() => employees.id),
  subject: text('subject').notNull(),
  description: text('description'),
  status: text('status', { enum: ['open', 'in_progress', 'waiting_client', 'resolved', 'closed'] }).default('open'),
  priority: text('priority', { enum: ['low', 'normal', 'high', 'urgent'] }).default('normal'),
  category: text('category'),
  tags: text('tags', { mode: 'json' }),
  resolvedAt: integer('resolved_at', { mode: 'timestamp' }),
  closedAt: integer('closed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  clientIdIdx: index('idx_support_tickets_client_id').on(table.clientId),
  assignedAgentIdx: index('idx_support_tickets_assigned_agent').on(table.assignedAgentId),
  statusIdx: index('idx_support_tickets_status').on(table.status),
}));

export type Conversation = typeof conversations.$inferSelect;
export type ConversationParticipant = typeof conversationParticipants.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type EmailLog = typeof emailLogs.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;