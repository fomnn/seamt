import { eq } from "drizzle-orm"
import db from "~~/server/db"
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
}: {
  courseId: string
  userId: string
  data: Awaited<ReturnType<typeof generateCourse>>
}) {
  const courseDataToInsert = buildCourseInsert({ courseId, userId, course: data.course })
  const chapterEntities = prepareChapterEntities({ chapters: data.chapters, courseId })

  const resourceAvailability = await db.query.courseAvailabilityTable.findFirst({
    where: {
      courseId,
    },
  })

  await db.insert(coursesTable).values({
    ...courseDataToInsert,
    isPublic: resourceAvailability?.isPublic ?? false,
  })

  await Promise.all(
    chapterEntities.chapters.map((chapterData) =>
      db.insert(courseChaptersTable).values(chapterData),
    ),
  )

  await Promise.all(
    chapterEntities.subChapters.map((subChapterData) =>
      db.insert(courseSubChaptersTable).values(subChapterData),
    ),
  )

  await Promise.all(
    chapterEntities.quizzes.map((quizData) => db.insert(courseQuizzesTable).values(quizData)),
  )

  await db
    .update(courseAvailabilityTable)
    .set({
      status: "generated",
    })
    .where(eq(courseAvailabilityTable.courseId, courseId))
}
