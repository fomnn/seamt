import type { QueueDispatcher } from "~~/server/types/queue"
import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
import { courseAvailabilityTable, coursesTable } from "~~/server/db/schema"
import { invalidateCourseCaches } from "~~/server/utils/course-cache"
import { markCourseGenerationFailed } from "~~/server/utils/generation-status"

async function finalizeCourse(db: Database, courseId: string, chapterIds: string[]) {
  const now = new Date()

  await db.batch([
    db
      .update(courseAvailabilityTable)
      .set({ status: "generated", errorMessage: null })
      .where(eq(courseAvailabilityTable.courseId, courseId)),
    db.update(coursesTable).set({ publishedAt: now }).where(eq(coursesTable.id, courseId)),
  ])

  await invalidateCourseCaches(courseId, chapterIds)
  console.log(`Generated course with id ${courseId}`)
}

export async function continueCourseGeneration({
  courseId,
  order,
  userId,
  visibility,
  db,
  dispatch,
}: {
  courseId: string
  order: number
  userId: string
  visibility: "public" | "private"
  db: Database
  dispatch: QueueDispatcher
}) {
  const generationChapters = await db.query.courseGenerationChaptersTable.findMany({
    where: { courseId },
    orderBy: { order: "asc" },
  })

  const nextChapter = generationChapters.find(
    (chapter) => chapter.order > order && chapter.status !== "generated",
  )

  if (nextChapter) {
    await dispatch({
      type: "generate_course_chapter",
      courseId,
      order: nextChapter.order,
      userId,
      visibility,
    })
    return
  }

  if (generationChapters.every((chapter) => chapter.status === "generated")) {
    await finalizeCourse(
      db,
      courseId,
      generationChapters.map((chapter) => chapter.id),
    )
    return
  }

  if (generationChapters.some((chapter) => chapter.status === "failed")) {
    await markCourseGenerationFailed(db, courseId, "One or more chapters failed to generate")
  }
}
