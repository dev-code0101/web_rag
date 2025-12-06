import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core';

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  url: varchar('url', { length: 2048 }).notNull(),
  question: text('question').notNull(),
  status: varchar('status', { length: 20 })
    .notNull()
    .$type<'pending' | 'processing' | 'completed' | 'failed'>()
    .default('pending'),
  answer: text('answer'),
  error: text('error'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;


