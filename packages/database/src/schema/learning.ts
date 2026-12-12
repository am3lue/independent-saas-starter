import { sqliteTable, text, integer, real, index, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './core';

export const learningModules = sqliteTable('learning_modules', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  description: text('description'),
  shortDescription: text('short_description'),
  category: text('category'),
  difficulty: text('difficulty', { enum: ['beginner', 'intermediate', 'advanced'] }),
  estimatedHours: real('estimated_hours'),
  thumbnailUrl: text('thumbnail_url'),
  prerequisites: text('prerequisites', { mode: 'json' }),
  learningObjectives: text('learning_objectives', { mode: 'json' }),
  tags: text('tags', { mode: 'json' }),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  isFree: integer('is_free', { mode: 'boolean' }).default(true),
  sortOrder: integer('sort_order').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  categoryIdx: index('idx_learning_modules_category').on(table.category),
  difficultyIdx: index('idx_learning_modules_difficulty').on(table.difficulty),
  isPublishedIdx: index('idx_learning_modules_is_published').on(table.isPublished),
}));

export const lessons = sqliteTable('lessons', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  moduleId: text('module_id').notNull().references(() => learningModules.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  content: text('content'),
  contentType: text('content_type').default('markdown'),
  videoUrl: text('video_url'),
  videoDurationSeconds: integer('video_duration_seconds'),
  labConfig: text('lab_config', { mode: 'json' }),
  sortOrder: integer('sort_order').default(0),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  isFreePreview: integer('is_free_preview', { mode: 'boolean' }).default(false),
  estimatedMinutes: integer('estimated_minutes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  moduleIdIdx: index('idx_lessons_module_id').on(table.moduleId),
  isPublishedIdx: index('idx_lessons_is_published').on(table.isPublished),
  moduleSlugUnique: uniqueIndex('idx_lessons_module_slug').on(table.moduleId, table.slug),
}));

export const quizzes = sqliteTable('quizzes', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  lessonId: text('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
  moduleId: text('module_id').references(() => learningModules.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  passingScore: integer('passing_score').default(70),
  timeLimitMinutes: integer('time_limit_minutes'),
  maxAttempts: integer('max_attempts').default(3),
  shuffleQuestions: integer('shuffle_questions', { mode: 'boolean' }).default(true),
  showCorrectAnswers: integer('show_correct_answers', { mode: 'boolean' }).default(true),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
});

export const quizQuestions = sqliteTable('quiz_questions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  quizId: text('quiz_id').notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['single_choice', 'multiple_choice', 'true_false', 'fill_blank', 'code'] }).notNull(),
  question: text('question').notNull(),
  explanation: text('explanation'),
  options: text('options', { mode: 'json' }),
  correctAnswer: text('correct_answer', { mode: 'json' }).notNull(),
  points: integer('points').default(1),
  sortOrder: integer('sort_order').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  quizIdIdx: index('idx_quiz_questions_quiz_id').on(table.quizId),
}));

export const userProgress = sqliteTable('user_progress', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  moduleId: text('module_id').references(() => learningModules.id, { onDelete: 'cascade' }),
  lessonId: text('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
  quizId: text('quiz_id').references(() => quizzes.id, { onDelete: 'cascade' }),
  status: text('status', { enum: ['not_started', 'in_progress', 'completed', 'failed'] }).default('not_started'),
  score: integer('score'),
  timeSpentSeconds: integer('time_spent_seconds').default(0),
  attempts: integer('attempts').default(0),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdIdx: index('idx_user_progress_user_id').on(table.userId),
  moduleIdIdx: index('idx_user_progress_module_id').on(table.moduleId),
  statusIdx: index('idx_user_progress_status').on(table.status),
  uniqueProgress: uniqueIndex('idx_user_progress_unique').on(table.userId, table.moduleId, table.lessonId, table.quizId),
}));

export const quizAttempts = sqliteTable('quiz_attempts', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  quizId: text('quiz_id').notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  answers: text('answers', { mode: 'json' }).notNull(),
  score: integer('score').notNull(),
  passed: integer('passed', { mode: 'boolean' }).notNull(),
  timeSpentSeconds: integer('time_spent_seconds'),
  startedAt: integer('started_at', { mode: 'timestamp' }).default(sql`CURRENT_TIMESTAMP`),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
}, (table) => ({
  userIdIdx: index('idx_quiz_attempts_user_id').on(table.userId),
  quizIdIdx: index('idx_quiz_attempts_quiz_id').on(table.quizId),
}));

export type LearningModule = typeof learningModules.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;