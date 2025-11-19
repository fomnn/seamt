import { randomUUID } from 'node:crypto'
import { relations } from 'drizzle-orm'
import { int, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const usersTable = sqliteTable('users_table', {
  id: text('id').primaryKey().$defaultFn(() => randomUUID()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
})

export const coursesTable = sqliteTable('courses_table', {
  id: text('id').primaryKey().$defaultFn(() => randomUUID()),
  topic: text('topic').notNull(),
  description: text('description').notNull(),
  userId: text('user_id').notNull().references(() => usersTable.id),
})

export const chaptersTable = sqliteTable('chapters_table', {
  id: text('id').primaryKey().$defaultFn(() => randomUUID()),
  courseId: text('course_id').notNull().references(() => coursesTable.id),
  order: int('order').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  estimatedTimeReading: integer('estimated_time_reading'), // in minutes
})

export const subChaptersTable = sqliteTable('sub_chapters_table', {
  id: text('id').primaryKey().$defaultFn(() => randomUUID()),
  chapterId: text('chapter_id').notNull().references(() => chaptersTable.id),
  title: text('title').notNull(),
  content: text('content').notNull(),
})

export const usersRelations = relations(usersTable, ({ many }) => ({
  courses: many(coursesTable),
}))

export const coursesRelations = relations(coursesTable, ({ one, many }) => ({
  user: one(usersTable, {
    fields: [coursesTable.userId],
    references: [usersTable.id],
  }),
  chapters: many(chaptersTable),
}))

export const chaptersRelations = relations(chaptersTable, ({ one, many }) => ({
  course: one(coursesTable, {
    fields: [chaptersTable.courseId],
    references: [coursesTable.id],
  }),
  subChapters: many(subChaptersTable),
}))

export const subChaptersRelations = relations(subChaptersTable, ({ one }) => ({
  chapter: one(chaptersTable, {
    fields: [subChaptersTable.chapterId],
    references: [chaptersTable.id],
  }),
}))
