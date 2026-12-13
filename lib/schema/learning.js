const { sqliteTable, text, integer, real, index, uniqueIndex, sql } = require('drizzle-orm/sqlite-core');
const { sql: drizzleSql } = require('drizzle-orm');
const { users } = require('./core');

const learningModules = sqliteTable('learning_modules', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  description: text('description'),
  shortDescription: text('short_description'),
  category: text('category'),
  difficulty: text('difficulty'),
  estimatedHours: real('estimated_hours'),
  thumbnailUrl: text('thumbnail_url'),
  prerequisites: text('prerequisites'),
  learningObjectives: text('learning_objectives'),
  tags: text('tags', { mode: 'json' }),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  isFree: integer('is_free', { mode: 'boolean' }).default(true),
  sortOrder: integer('sort_order').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
}, (table) => ({
  slugIdx: uniqueIndex('idx_learning_modules_slug').on(table.slug),
  isPublishedIdx: index('idx_learning_modules_is_published').on(table.isPublished),
}));

const lessons = sqliteTable('lessons', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  moduleId: text('module_id').notNull().references(() => learningModules.id, { onDelete: 'cascade' }),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  description: text('description'),
  content: text('content'),
  contentType: text('content_type', { enum: ['markdown', 'html', 'video', 'interactive'] }).default('markdown'),
  videoUrl: text('video_url'),
  videoDurationSeconds: integer('video_duration_seconds'),
  labConfig: text('lab_config', { mode: 'json' }),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  isFree: integer('is_free', { mode: 'boolean' }).default(true),
  sortOrder: integer('sort_order').default(0),
  estimatedMinutes: integer('estimated_minutes').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
}, (table) => ({
  moduleIdIdx: index('idx_lessons_module_id').on(table.moduleId),
  slugIdx: uniqueIndex('idx_lessons_slug').on(table.slug),
  isPublishedIdx: index('idx_lessons_is_published').on(table.isPublished),
}));

const quizzes = sqliteTable('quizzes', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  moduleId: text('module_id').notNull().references(() => learningModules.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  passingScore: integer('passing_score').default(70),
  timeLimitMinutes: integer('time_limit_minutes'),
  isPublished: integer('is_published', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
}, (table) => ({
  moduleIdIdx: index('idx_quizzes_module_id').on(table.moduleId),
  isPublishedIdx: index('idx_quizzes_is_published').on(table.isPublished),
}));

const quizQuestions = sqliteTable('quiz_questions', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  quizId: text('quiz_id').notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  question: text('question').notNull(),
  options: text('options', { mode: 'json' }).notNull(),
  correctAnswer: integer('correct_answer').notNull(),
  explanation: text('explanation'),
  sortOrder: integer('sort_order').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
}, (table) => ({
  quizIdIdx: index('idx_quiz_questions_quiz_id').on(table.quizId),
}));

const userProgress = sqliteTable('user_progress', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().references(() => require('./core').users.id, { onDelete: 'cascade' }),
  moduleId: text('module_id').notNull().references(() => learningModules.id, { onDelete: 'cascade' }),
  lessonId: text('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
  quizId: text('quiz_id').references(() => require('./learning').quizzes.id, { onDelete: 'cascade' }),
  completed: integer('completed', { mode: 'boolean' }).default(false),
  score: integer('score'),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
}, (table) => ({
  userIdIdx: index('idx_user_progress_user_id').on(table.userId),
  moduleIdIdx: index('idx_user_progress_module_id').on(table.moduleId),
  lessonIdIdx: index('idx_user_progress_lesson_id').on(table.lessonId),
  quizIdIdx: index('idx_user_progress_quiz_id').on(table.quizId),
  userModuleIdx: uniqueIndex('idx_user_progress_user_module').on(table.userId, table.moduleId),
  userLessonIdx: uniqueIndex('idx_user_progress_user_lesson').on(table.userId, table.lessonId),
  userQuizIdx: uniqueIndex('idx_user_progress_user_quiz').on(table.userId, table.quizId),
}));

const quizAttempts = sqliteTable('quiz_attempts', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  quizId: text('quiz_id').notNull().references(() => require('./learning').quizzes.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => require('./core').users.id, { onDelete: 'cascade' }),
  score: integer('score').notNull(),
  passed: integer('passed', { mode: 'boolean' }).default(false),
  answers: text('answers', { mode: 'json' }).notNull(),
  startedAt: integer('started_at', { mode: 'timestamp' }).default(drizzleSql`CURRENT_TIMESTAMP`),
  completedAt: integer('completed_at', { mode: 'timestamp' }),
}, (table) => ({
  quizIdIdx: index('idx_quiz_attempts_quiz_id').on(table.quizId),
  userIdIdx: index('idx_quiz_attempts_user_id').on(table.userId),
  userQuizIdx: uniqueIndex('idx_quiz_attempts_user_quiz').on(table.userId, table.quizId),
}));

module.exports = {
  learningModules,
  lessons,
  quizzes,
  quizQuestions,
  userProgress,
  quizAttempts,
};
