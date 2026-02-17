import { defineRelations } from "drizzle-orm"
import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

const availabilityStatusEnum = ["generated", "in_progress", "failed"] as const

const timestamps = {
  createdAt: timestamp("created_at").$defaultFn(() => new Date()),
  updatedAt: timestamp("updated_at")
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
}

export const usersTable = pgTable("users_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  archivedAt: timestamp("archived_at"),
  ...timestamps,
})

export const coursesTable = pgTable("courses_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  topic: text("topic").notNull(),
  description: text("description").notNull(),
  isPublic: boolean("is_public").notNull().default(false),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  archivedAt: timestamp("archived_at"),
  ...timestamps,
})

export const courseChaptersTable = pgTable("course_chapters_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => coursesTable.id, { onDelete: "cascade" }),
  order: integer("order").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  // in minutes
  estimatedTimeReading: integer("estimated_time_reading"),
  ...timestamps,
})

export const courseSubChaptersTable = pgTable("course_sub_chapters_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  chapterId: uuid("chapter_id")
    .notNull()
    .references(() => courseChaptersTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  ...timestamps,
})

export const courseQuizzesTable = pgTable("course_quizzes_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  chapterId: uuid("chapter_id")
    .notNull()
    .references(() => courseChaptersTable.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  options: text("options").array().notNull(),
  answer: text("answer").notNull(),
  explanation: text("explanation").notNull(),
  ...timestamps,
})

export const courseAvailabilityTable = pgTable("course_availability_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  status: text("status", { enum: availabilityStatusEnum }).notNull(),
  topic: text("topic").notNull(),
  isPublic: boolean("is_public").notNull().default(false),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  courseId: uuid("course_id").notNull(),
  ...timestamps,
})

export const cheatsheetsTable = pgTable("cheatsheets_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  ...timestamps,
})

export const cheatsheetSectionsTable = pgTable("cheatsheet_sections_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  cheatsheetId: uuid("cheatsheet_id")
    .notNull()
    .references(() => cheatsheetsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  order: integer("order").notNull(),
  ...timestamps,
})

export const cheatsheetSectionEntriesTable = pgTable("cheatsheet_section_entries_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  sectionId: uuid("section_id")
    .notNull()
    .references(() => cheatsheetSectionsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  content: text("content").notNull(),
  order: integer("order").notNull(),
  ...timestamps,
})

export const cheatsheetAvailabilityTable = pgTable("cheatsheet_availability_table", {
  id: uuid("id").primaryKey().defaultRandom(),
  status: text("status", { enum: availabilityStatusEnum }).notNull(),
  topic: text("topic").notNull(),
  isPublic: boolean("is_public").notNull().default(false),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  cheatsheetId: uuid("cheatsheet_id").notNull(),
  ...timestamps,
})

export const relations = defineRelations(
  {
    usersTable,
    coursesTable,
    courseChaptersTable,
    courseSubChaptersTable,
    courseQuizzesTable,
    courseAvailabilityTable,
    cheatsheetsTable,
    cheatsheetSectionsTable,
    cheatsheetSectionEntriesTable,
    cheatsheetAvailabilityTable,
  },
  // oxlint-disable-next-line max-lines-per-function
  (r) => ({
    usersTable: {
      courses: r.many.coursesTable({
        from: r.usersTable.id,
        to: r.coursesTable.userId,
      }),
      cheatsheets: r.many.cheatsheetsTable({
        from: r.usersTable.id,
        to: r.cheatsheetsTable.userId,
      }),
    },
    coursesTable: {
      user: r.one.usersTable({
        from: r.coursesTable.userId,
        to: r.usersTable.id,
      }),
      chapters: r.many.courseChaptersTable({
        from: r.coursesTable.id,
        to: r.courseChaptersTable.courseId,
      }),
    },
    courseChaptersTable: {
      course: r.one.coursesTable({
        from: r.courseChaptersTable.courseId,
        to: r.coursesTable.id,
      }),
      subChapters: r.many.courseSubChaptersTable({
        from: r.courseChaptersTable.id,
        to: r.courseSubChaptersTable.chapterId,
      }),
    },
    courseSubChaptersTable: {
      chapter: r.one.courseChaptersTable({
        from: r.courseSubChaptersTable.chapterId,
        to: r.courseChaptersTable.id,
      }),
    },
    courseAvailabilityTable: {
      user: r.one.usersTable({
        from: r.courseAvailabilityTable.userId,
        to: r.usersTable.id,
      }),
    },
    cheatsheetsTable: {
      user: r.one.usersTable({
        from: r.cheatsheetsTable.userId,
        to: r.usersTable.id,
      }),
      sections: r.many.cheatsheetSectionsTable({
        from: r.cheatsheetsTable.id,
        to: r.cheatsheetSectionsTable.cheatsheetId,
      }),
    },
    cheatsheetSectionsTable: {
      cheatsheet: r.one.cheatsheetsTable({
        from: r.cheatsheetSectionsTable.cheatsheetId,
        to: r.cheatsheetsTable.id,
      }),
      entries: r.many.cheatsheetSectionEntriesTable({
        from: r.cheatsheetSectionsTable.id,
        to: r.cheatsheetSectionEntriesTable.sectionId,
      }),
    },
    cheatsheetSectionEntriesTable: {
      section: r.one.cheatsheetSectionsTable({
        from: r.cheatsheetSectionEntriesTable.sectionId,
        to: r.cheatsheetSectionsTable.id,
      }),
    },
  }),
)

export type UserInsert = typeof usersTable.$inferInsert
export type UserSelect = typeof usersTable.$inferSelect
export type CourseInsert = typeof coursesTable.$inferInsert
export type CourseSelect = typeof coursesTable.$inferSelect
export type CourseChapterInsert = typeof courseChaptersTable.$inferInsert
export type CourseChapterSelect = typeof courseChaptersTable.$inferSelect
export type CourseSubChapterInsert = typeof courseSubChaptersTable.$inferInsert
export type CourseSubChapterSelect = typeof courseSubChaptersTable.$inferSelect
export type CourseQuizInsert = typeof courseQuizzesTable.$inferInsert
export type CourseQuizSelect = typeof courseQuizzesTable.$inferSelect
export type CourseAvailabilityInsert = typeof courseAvailabilityTable.$inferInsert
export type CourseAvailabilitySelect = typeof courseAvailabilityTable.$inferSelect
export type CheatsheetInsert = typeof cheatsheetsTable.$inferInsert
export type CheatsheetSelect = typeof cheatsheetsTable.$inferSelect
export type CheatsheetSectionInsert = typeof cheatsheetSectionsTable.$inferInsert
export type CheatsheetSectionSelect = typeof cheatsheetSectionsTable.$inferSelect
export type CheatsheetSectionEntryInsert = typeof cheatsheetSectionEntriesTable.$inferInsert
export type CheatsheetSectionEntrySelect = typeof cheatsheetSectionEntriesTable.$inferSelect
export type CheatsheetAvailabilityInsert = typeof cheatsheetAvailabilityTable.$inferInsert
export type CheatsheetAvailabilitySelect = typeof cheatsheetAvailabilityTable.$inferSelect
