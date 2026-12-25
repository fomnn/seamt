import { and, eq, ne } from "drizzle-orm"

import type { QueueMessage } from "../types/queue"
import type { Database } from "./db"

import {
  cheatsheetAvailabilityTable,
  cheatsheetGenerationSectionsTable,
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
  // A stale failure from a duplicate delivery must never overwrite a job that
  // already finished.
  await db
    .update(cheatsheetAvailabilityTable)
    .set({
      status: "failed",
      errorMessage: getGenerationErrorMessage(error),
    })
    .where(
      and(
        eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId),
        eq(cheatsheetAvailabilityTable.status, "in_progress"),
      ),
    )
}

export async function markCheatsheetSectionFailed(
  db: Database,
  cheatsheetId: string,
  order: number,
  error: unknown,
  claimToken?: string,
) {
  const errorMessage = getGenerationErrorMessage(error)

  // With a claim token only that delivery may fail the section; without one
  // (queue attempt cap) just never touch a section that already finished.
  const failedSections = await db
    .update(cheatsheetGenerationSectionsTable)
    .set({
      status: "failed",
      errorMessage,
      claimToken: null,
      leaseExpiresAt: null,
    })
    .where(
      and(
        eq(cheatsheetGenerationSectionsTable.cheatsheetId, cheatsheetId),
        eq(cheatsheetGenerationSectionsTable.order, order),
        ne(cheatsheetGenerationSectionsTable.status, "generated"),
        claimToken ? eq(cheatsheetGenerationSectionsTable.claimToken, claimToken) : undefined,
      ),
    )
    .returning({ id: cheatsheetGenerationSectionsTable.id })

  if (failedSections.length > 0) {
    await markCheatsheetGenerationFailed(db, cheatsheetId, error)
  }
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
    case "generate_cheatsheet_section":
      await markCheatsheetSectionFailed(db, message.cheatsheetId, message.order, error)
      break
  }
}
