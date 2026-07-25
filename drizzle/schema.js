import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// This table stores user history
export const histories = sqliteTable('histories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  syllabusText: text('syllabus_text').notNull(),
  tasks: text('tasks').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).defaultNow(),
});