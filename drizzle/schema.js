import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// LEGACY — still used by the old /api/history route and current UI
// until the chat interface rebuild replaces them. Do not remove until
// app/page.js and Sidebar.jsx are migrated to the conversations API.
export const histories = sqliteTable('histories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  title: text('title'),
  type: text('type').notNull().default('syllabus'),
  syllabusText: text('syllabus_text').notNull(),
  tasks: text('tasks').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});

// A conversation is one thread — e.g. one syllabus session, one assignment session
export const conversations = sqliteTable('conversations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  title: text('title'),
  type: text('type').notNull().default('syllabus'),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});

// A message is one turn in a conversation — either the user or the AI
export const messages = sqliteTable('messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  conversationId: integer('conversation_id').notNull(),
  role: text('role').notNull(),
  content: text('content').notNull(),
  tasks: text('tasks'),
  createdAt: integer('created_at', { mode: 'timestamp' }),
});