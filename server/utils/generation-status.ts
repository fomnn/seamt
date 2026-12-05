import { and, eq } from "drizzle-orm"

import type { QueueMessage } from "../types/queue"
import type { Database } from "./db"

import {
  cheatsheetAvailabilityTable,
  courseAvailabilityTable,
  courseGenerationChaptersTable,
} from "../db/schema"
import { getGenerationErrorMessage } from "./generation-error"

export async function markCourseGenerationFailed(db: Database, courseId: string, error: unknown) {
  await db
    .update(courseAvailabilityTable)
    .set({
      status: "failed",
      errorMessage: getGenerationErrorMessage(error),
    })
    .where(eq(courseAvailabilityTable.courseId, courseId))
}

export async function markCourseChapterFailed(
  db: Database,
  courseId: string,
  order: number,
  error: unknown,
) {
  const errorMessage = getGenerationErrorMessage(error)

  await db
    .update(courseGenerationChaptersTable)
    .set({
      status: "failed",
      errorMessage,
    })
    .where(
      and(
        eq(courseGenerationChaptersTable.courseId, courseId),
        eq(courseGenerationChaptersTable.order, order),
      ),
    )

  await markCourseGenerationFailed(db, courseId, error)
}

export async function markCheatsheetGenerationFailed(
  db: Database,
  cheatsheetId: string,
  error: unknown,
) {
  await db
    .update(cheatsheetAvailabilityTable)
    .set({
      status: "failed",
      errorMessage: getGenerationErrorMessage(error),
    })
    .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId))
}

export async function markQueueMessageFailed(message: QueueMessage, db: Database, error: unknown) {
  switch (message.type) {
    case "generate_course":
      await markCourseGenerationFailed(db, message.courseId, error)
      break
    case "generate_course_chapter":
      await markCourseChapterFailed(db, message.courseId, message.order, error)
      break
    case "generate_cheatsheet":
      await markCheatsheetGenerationFailed(db, message.cheatsheetId, error)
      break
  }
}
