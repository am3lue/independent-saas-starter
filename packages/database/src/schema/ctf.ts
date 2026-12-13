import { sqliteTable, text, integer, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './core';

export const ctfChallenges = sqliteTable(
  'ctf_challenges',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    title: text('title').notNull(),
    description: text('description').notNull(),
    category: text('category').notNull(),
    difficulty: text('difficulty', {
      enum: ['easy', 'medium', 'hard', 'critical'],
    }).notNull(),
    points: integer('points').notNull(),
    // SHA-256 hash of the flag — never exposed to the client
    flagHash: text('flag_hash').notNull(),
    isActive: integer('is_active', { mode: 'boolean' }).default(true),
    createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
    updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    categoryIdx: index('idx_ctf_challenges_category').on(table.category),
    difficultyIdx: index('idx_ctf_challenges_difficulty').on(table.difficulty),
    isActiveIdx: index('idx_ctf_challenges_is_active').on(table.isActive),
  }),
);

export const ctfSolves = sqliteTable(
  'ctf_solves',
  {
    id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    challengeId: text('challenge_id')
      .notNull()
      .references(() => ctfChallenges.id, { onDelete: 'cascade' }),
    // The flag the user submitted (not the hash, not the correct flag)
    submittedFlag: text('submitted_flag').notNull(),
    pointsEarned: integer('points_earned').notNull(),
    solvedAt: integer('solved_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    userIdIdx: index('idx_ctf_solves_user_id').on(table.userId),
    challengeIdIdx: index('idx_ctf_solves_challenge_id').on(table.challengeId),
    userChallengeUnique: uniqueIndex('idx_ctf_solves_user_challenge_unique').on(
      table.userId,
      table.challengeId,
    ),
  }),
);

export type CtfChallenge = typeof ctfChallenges.$inferSelect;
export type NewCtfChallenge = typeof ctfChallenges.$inferInsert;
export type CtfSolve = typeof ctfSolves.$inferSelect;
export type NewCtfSolve = typeof ctfSolves.$inferInsert;
