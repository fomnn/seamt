import { randomUUID } from "node:crypto";
import { relations } from "drizzle-orm";
import { int, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const courseAvailabilityStatusEnum = ["generated", "in_progress", "failed"] as const;

export const timestamps = {
	createdAt: int("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
	updatedAt: int("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()),
};

export const usersTable = sqliteTable("users_table", {
	id: text("id").primaryKey().$defaultFn(() => randomUUID()),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	password: text("password").notNull(),
	archivedAt: int("archived_at", { mode: "timestamp" }),
	...timestamps,
});

export const coursesTable = sqliteTable("courses_table", {
	id: text("id").primaryKey().$defaultFn(() => randomUUID()),
	topic: text("topic").notNull(),
	description: text("description").notNull(),
	userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
	archivedAt: int("archived_at", { mode: "timestamp" }),
	...timestamps,
});

export const courseAvailabilityTable = sqliteTable("course_availability_table", {
	id: text("id").primaryKey().$defaultFn(() => randomUUID()),
	status: text("status", { enum: courseAvailabilityStatusEnum }).notNull(),
	topic: text("topic").notNull(),
	userId: text("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
	courseId: text("course_id").notNull().references(() => coursesTable.id, { onDelete: "cascade" }),
	...timestamps,
});

export const chaptersTable = sqliteTable("chapters_table", {
	id: text("id").primaryKey().$defaultFn(() => randomUUID()),
	courseId: text("course_id").notNull().references(() => coursesTable.id, { onDelete: "cascade" }),
	order: int("order").notNull(),
	title: text("title").notNull(),
	description: text("description").notNull(),
	estimatedTimeReading: integer("estimated_time_reading"), // in minutes
	...timestamps,
});

export const subChaptersTable = sqliteTable("sub_chapters_table", {
	id: text("id").primaryKey().$defaultFn(() => randomUUID()),
	chapterId: text("chapter_id").notNull().references(() => chaptersTable.id, { onDelete: "cascade" }),
	title: text("title").notNull(),
	content: text("content").notNull(),
	...timestamps,
});

export const quizzesTable = sqliteTable("quizzes_table", {
	id: text("id").primaryKey().$defaultFn(() => randomUUID()),
	chapterId: text("chapter_id").notNull().references(() => chaptersTable.id, { onDelete: "cascade" }),
	question: text("question").notNull(),
	options: text("options", { mode: "json" }).$type<string[]>().notNull(),
	answer: text("answer").notNull(),
	explanation: text("explanation").notNull(),
	...timestamps,
});

export const usersRelations = relations(usersTable, ({ many }) => ({
	courses: many(coursesTable),
}));

export const coursesRelations = relations(coursesTable, ({ one, many }) => ({
	user: one(usersTable, {
		fields: [coursesTable.userId],
		references: [usersTable.id],
	}),
	chapters: many(chaptersTable),
}));

export const chaptersRelations = relations(chaptersTable, ({ one, many }) => ({
	course: one(coursesTable, {
		fields: [chaptersTable.courseId],
		references: [coursesTable.id],
	}),
	subChapters: many(subChaptersTable),
}));

export const subChaptersRelations = relations(subChaptersTable, ({ one }) => ({
	chapter: one(chaptersTable, {
		fields: [subChaptersTable.chapterId],
		references: [chaptersTable.id],
	}),
}));

export const courseAvailabilityRelations = relations(courseAvailabilityTable, ({ one }) => ({
	user: one(usersTable, {
		fields: [courseAvailabilityTable.userId],
		references: [usersTable.id],
	}),
}));
