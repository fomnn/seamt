import { defineRelations } from "drizzle-orm"
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core"

const availabilityStatusEnum = ["generated", "in_progress", "failed"] as const
const oauthProviderEnum = ["google"] as const

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
}

export const usersTable = sqliteTable("users_table", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull().unique(),
  password: text("password"),
  oauthProvider: text("oauth_provider", { enum: oauthProviderEnum }),
  archivedAt: integer("archived_at", { mode: "timestamp" }),
  ...timestamps,
})

export const profilesTable = sqliteTable("profiles_table", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" })
    .unique(),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  ...timestamps,
})

export const coursesTable = sqliteTable(
  "courses_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    topic: text("topic").notNull(),
    description: text("description").notNull(),
    isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    publishedAt: integer("published_at", { mode: "timestamp" }),
    archivedAt: integer("archived_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (table) => [
    index("courses_user_id_idx").on(table.userId),
    index("courses_public_published_idx").on(table.isPublic, table.publishedAt),
  ],
)

export const courseGenerationChaptersTable = sqliteTable(
  "course_generation_chapters_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    courseId: text("course_id")
      .notNull()
      .references(() => coursesTable.id, { onDelete: "cascade" }),
    order: integer("order").notNull(),
    title: text("title").notNull(),
    status: text("status", { enum: availabilityStatusEnum }).notNull().default("in_progress"),
    errorMessage: text("error_message"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("course_generation_chapters_course_order_unique").on(table.courseId, table.order),
    index("course_generation_chapters_course_id_idx").on(table.courseId),
  ],
)

export const courseChaptersTable = sqliteTable(
  "course_chapters_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    courseId: text("course_id")
      .notNull()
      .references(() => coursesTable.id, { onDelete: "cascade" }),
    order: integer("order").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    // in minutes
    estimatedTimeReading: integer("estimated_time_reading"),
    ...timestamps,
  },
  (table) => [index("course_chapters_course_id_idx").on(table.courseId)],
)

export const courseSubChaptersTable = sqliteTable(
  "course_sub_chapters_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => courseChaptersTable.id, { onDelete: "cascade" }),
    order: integer("order").notNull().default(0),
    title: text("title").notNull(),
    content: text("content").notNull(),
    ...timestamps,
  },
  (table) => [index("course_sub_chapters_chapter_order_idx").on(table.chapterId, table.order)],
)

export const courseQuizzesTable = sqliteTable(
  "course_quizzes_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => courseChaptersTable.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    options: text("options", { mode: "json" }).$type<string[]>().notNull(),
    answer: text("answer").notNull(),
    explanation: text("explanation").notNull(),
    ...timestamps,
  },
  (table) => [index("course_quizzes_chapter_id_idx").on(table.chapterId)],
)

export const quizAttemptsTable = sqliteTable(
  "quiz_attempts_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => coursesTable.id, { onDelete: "cascade" }),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => courseChaptersTable.id, { onDelete: "cascade" }),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    answers: text("answers", { mode: "json" })
      .$type<{ quizId: string; answer: string }[]>()
      .notNull(),
    ...timestamps,
  },
  (table) => [
    index("quiz_attempts_user_chapter_idx").on(table.userId, table.chapterId),
    index("quiz_attempts_user_course_idx").on(table.userId, table.courseId),
  ],
)

export const chapterProgressTable = sqliteTable(
  "chapter_progress_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    courseId: text("course_id")
      .notNull()
      .references(() => coursesTable.id, { onDelete: "cascade" }),
    chapterId: text("chapter_id")
      .notNull()
      .references(() => courseChaptersTable.id, { onDelete: "cascade" }),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    lastVisitedAt: integer("last_visited_at", { mode: "timestamp" })
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("chapter_progress_user_course_chapter_unique").on(
      table.userId,
      table.courseId,
      table.chapterId,
    ),
  ],
)

export const courseAvailabilityTable = sqliteTable(
  "course_availability_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    status: text("status", { enum: availabilityStatusEnum }).notNull(),
    topic: text("topic").notNull(),
    isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    courseId: text("course_id").notNull(),
    errorMessage: text("error_message"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("course_availability_course_id_unique").on(table.courseId),
    index("course_availability_user_status_idx").on(table.userId, table.status),
  ],
)

export const cheatsheetsTable = sqliteTable(
  "cheatsheets_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    description: text("description").notNull(),
    isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    sourceCourseId: text("source_course_id").references(() => coursesTable.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (table) => [index("cheatsheets_user_id_idx").on(table.userId)],
)

export const cheatsheetSectionsTable = sqliteTable(
  "cheatsheet_sections_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    cheatsheetId: text("cheatsheet_id")
      .notNull()
      .references(() => cheatsheetsTable.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    order: integer("order").notNull(),
    ...timestamps,
  },
  (table) => [index("cheatsheet_sections_cheatsheet_id_idx").on(table.cheatsheetId)],
)

export const cheatsheetSectionEntriesTable = sqliteTable(
  "cheatsheet_section_entries_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    sectionId: text("section_id")
      .notNull()
      .references(() => cheatsheetSectionsTable.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    order: integer("order").notNull(),
    ...timestamps,
  },
  (table) => [index("cheatsheet_entries_section_id_idx").on(table.sectionId)],
)

export const cheatsheetAvailabilityTable = sqliteTable(
  "cheatsheet_availability_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    status: text("status", { enum: availabilityStatusEnum }).notNull(),
    topic: text("topic").notNull(),
    isPublic: integer("is_public", { mode: "boolean" }).notNull().default(false),
    userId: text("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    cheatsheetId: text("cheatsheet_id").notNull(),
    sourceCourseId: text("source_course_id"),
    generatedTitle: text("generated_title"),
    generatedDescription: text("generated_description"),
    errorMessage: text("error_message"),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("cheatsheet_availability_cheatsheet_id_unique").on(table.cheatsheetId),
    index("cheatsheet_availability_user_status_idx").on(table.userId, table.status),
  ],
)

export const cheatsheetGenerationSectionsTable = sqliteTable(
  "cheatsheet_generation_sections_table",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // The cheatsheet row is only written once every section is generated, so
    // section checkpoints reference the availability job instead.
    cheatsheetId: text("cheatsheet_id")
      .notNull()
      .references(() => cheatsheetAvailabilityTable.cheatsheetId, { onDelete: "cascade" }),
    order: integer("order").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    entries: text("entries", { mode: "json" }).$type<
      { order: number; title: string; content: string }[]
    >(),
    sourceChapterId: text("source_chapter_id"),
    status: text("status", { enum: availabilityStatusEnum }).notNull().default("in_progress"),
    errorMessage: text("error_message"),
    claimToken: text("claim_token"),
    leaseExpiresAt: integer("lease_expires_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("cheatsheet_generation_sections_cheatsheet_order_unique").on(
      table.cheatsheetId,
      table.order,
    ),
    index("cheatsheet_generation_sections_cheatsheet_id_idx").on(table.cheatsheetId),
  ],
)

export const relations = defineRelations(
  {
    usersTable,
    profilesTable,
    coursesTable,
    courseGenerationChaptersTable,
    courseChaptersTable,
    courseSubChaptersTable,
    courseQuizzesTable,
    quizAttemptsTable,
    chapterProgressTable,
    courseAvailabilityTable,
    cheatsheetsTable,
    cheatsheetSectionsTable,
    cheatsheetSectionEntriesTable,
    cheatsheetAvailabilityTable,
    cheatsheetGenerationSectionsTable,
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
      profile: r.one.profilesTable({
        from: r.usersTable.id,
        to: r.profilesTable.userId,
      }),
      quizAttempts: r.many.quizAttemptsTable({
        from: r.usersTable.id,
        to: r.quizAttemptsTable.userId,
      }),
      chapterProgress: r.many.chapterProgressTable({
        from: r.usersTable.id,
        to: r.chapterProgressTable.userId,
      }),
    },
    profilesTable: {
      user: r.one.usersTable({
        from: r.profilesTable.userId,
        to: r.usersTable.id,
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
      generationChapters: r.many.courseGenerationChaptersTable({
        from: r.coursesTable.id,
        to: r.courseGenerationChaptersTable.courseId,
      }),
    },
    courseGenerationChaptersTable: {
      course: r.one.coursesTable({
        from: r.courseGenerationChaptersTable.courseId,
        to: r.coursesTable.id,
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
      quizzes: r.many.courseQuizzesTable({
        from: r.courseChaptersTable.id,
        to: r.courseQuizzesTable.chapterId,
      }),
    },
    courseSubChaptersTable: {
      chapter: r.one.courseChaptersTable({
        from: r.courseSubChaptersTable.chapterId,
        to: r.courseChaptersTable.id,
      }),
    },
    quizAttemptsTable: {
      user: r.one.usersTable({
        from: r.quizAttemptsTable.userId,
        to: r.usersTable.id,
      }),
      course: r.one.coursesTable({
        from: r.quizAttemptsTable.courseId,
        to: r.coursesTable.id,
      }),
      chapter: r.one.courseChaptersTable({
        from: r.quizAttemptsTable.chapterId,
        to: r.courseChaptersTable.id,
      }),
    },
    chapterProgressTable: {
      user: r.one.usersTable({
        from: r.chapterProgressTable.userId,
        to: r.usersTable.id,
      }),
      course: r.one.coursesTable({
        from: r.chapterProgressTable.courseId,
        to: r.coursesTable.id,
      }),
      chapter: r.one.courseChaptersTable({
        from: r.chapterProgressTable.chapterId,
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
      sourceCourse: r.one.coursesTable({
        from: r.cheatsheetsTable.sourceCourseId,
        to: r.coursesTable.id,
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

export type InsertUser = typeof usersTable.$inferInsert
export type SelectUser = typeof usersTable.$inferSelect
export type InsertProfile = typeof profilesTable.$inferInsert
export type SelectProfile = typeof profilesTable.$inferSelect
export type InsertCourse = typeof coursesTable.$inferInsert
export type SelectCourse = typeof coursesTable.$inferSelect
export type InsertCourseChapter = typeof courseChaptersTable.$inferInsert
export type SelectCourseChapter = typeof courseChaptersTable.$inferSelect
export type InsertCourseGenerationChapter = typeof courseGenerationChaptersTable.$inferInsert
export type SelectCourseGenerationChapter = typeof courseGenerationChaptersTable.$inferSelect
export type InsertCourseSubChapter = typeof courseSubChaptersTable.$inferInsert
export type SelectCourseSubChapter = typeof courseSubChaptersTable.$inferSelect
export type InsertCourseQuiz = typeof courseQuizzesTable.$inferInsert
export type SelectCourseQuiz = typeof courseQuizzesTable.$inferSelect
export type InsertQuizAttempt = typeof quizAttemptsTable.$inferInsert
export type SelectQuizAttempt = typeof quizAttemptsTable.$inferSelect
export type InsertChapterProgress = typeof chapterProgressTable.$inferInsert
export type SelectChapterProgress = typeof chapterProgressTable.$inferSelect
export type InsertCourseAvailability = typeof courseAvailabilityTable.$inferInsert
export type SelectCourseAvailability = typeof courseAvailabilityTable.$inferSelect
export type InsertCheatsheet = typeof cheatsheetsTable.$inferInsert
export type SelectCheatsheet = typeof cheatsheetsTable.$inferSelect
export type InsertCheatsheetSection = typeof cheatsheetSectionsTable.$inferInsert
export type SelectCheatsheetSection = typeof cheatsheetSectionsTable.$inferSelect
export type InsertCheatsheetSectionEntry = typeof cheatsheetSectionEntriesTable.$inferInsert
export type SelectCheatsheetSectionEntry = typeof cheatsheetSectionEntriesTable.$inferSelect
export type InsertCheatsheetAvailability = typeof cheatsheetAvailabilityTable.$inferInsert
export type SelectCheatsheetAvailability = typeof cheatsheetAvailabilityTable.$inferSelect
export type InsertCheatsheetGenerationSection =
  typeof cheatsheetGenerationSectionsTable.$inferInsert
export type SelectCheatsheetGenerationSection =
  typeof cheatsheetGenerationSectionsTable.$inferSelect
