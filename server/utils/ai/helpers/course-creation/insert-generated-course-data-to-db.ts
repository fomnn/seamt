import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
import {
  courseAvailabilityTable,
  courseChaptersTable,
  courseQuizzesTable,
  coursesTable,
  courseSubChaptersTable,
} from "~~/server/db/schema"

import { buildCourseInsert } from "./build-course-insert"
import { prepareChapterEntities } from "./prepare-chapter-entitites"

export async function insertGeneratedCourseDataToDb({
  courseId,
  userId,
  data,
  db,
  visibility,
}: {
  courseId: string
  userId: string
  data: Awaited<ReturnType<typeof generateCourse>>
  db: Database
  visibility: "public" | "private"
}) {
  const courseDataToInsert = buildCourseInsert({ courseId, userId, course: data.course })
  const chapterEntities = prepareChapterEntities({ chapters: data.chapters, courseId })

  // D1 executes a batch as a single transaction, so a retry cannot leave a
  // partially written course behind. The delete makes the write idempotent:
  // any rows from a previous incomplete attempt are reset first (cascades).
  await db.batch([
    db.delete(coursesTable).where(eq(coursesTable.id, courseId)),
    db.insert(coursesTable).values({
      ...courseDataToInsert,
      isPublic: visibility === "public",
    }),
    ...chapterEntities.chapters.map((chapterData) =>
      db.insert(courseChaptersTable).values(chapterData),
    ),
    ...chapterEntities.subChapters.map((subChapterData) =>
      db.insert(courseSubChaptersTable).values(subChapterData),
    ),
    ...chapterEntities.quizzes.map((quizData) => db.insert(courseQuizzesTable).values(quizData)),
    db
      .update(courseAvailabilityTable)
      .set({
        status: "generated",
      })
      .where(eq(courseAvailabilityTable.courseId, courseId)),
  ])
}
