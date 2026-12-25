import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
import { cheatsheetGenerationSectionsTable } from "~~/server/db/schema"
import { invalidateCheatsheetCache } from "~~/server/utils/cheatsheet-cache"
import { markCheatsheetGenerationFailed } from "~~/server/utils/generation-status"

import type { GeneratedCheatsheet } from "../../types"

import { insertGeneratedCheatsheetDataToDb } from "./insert-generated-cheatsheet-data-to-db"

export async function finalizeCheatsheetGeneration({
  cheatsheetId,
  db,
}: {
  cheatsheetId: string
  db: Database
}) {
  const availability = await db.query.cheatsheetAvailabilityTable.findFirst({
    where: { cheatsheetId },
  })

  if (!availability || availability.status !== "in_progress") {
    return
  }

  const sections = await db.query.cheatsheetGenerationSectionsTable.findMany({
    where: { cheatsheetId },
    orderBy: { order: "asc" },
  })

  if (
    sections.length === 0 ||
    sections.some((section) => section.status !== "generated" || !section.entries?.length)
  ) {
    await markCheatsheetGenerationFailed(
      db,
      cheatsheetId,
      "One or more cheatsheet sections failed to generate",
    )
    return
  }

  let sourceCourseId = availability.sourceCourseId

  if (sourceCourseId) {
    const sourceCourse = await db.query.coursesTable.findFirst({
      where: { id: sourceCourseId },
      columns: { id: true },
    })

    if (!sourceCourse) {
      sourceCourseId = null
    }
  }

  const data: GeneratedCheatsheet = {
    cheatsheet: {
      title: availability.generatedTitle ?? availability.topic,
      description: availability.generatedDescription ?? "",
    },
    sections: sections.map((section) => ({
      order: section.order,
      title: section.title,
      description: section.description,
      entries: section.entries ?? [],
    })),
  }

  await insertGeneratedCheatsheetDataToDb({
    cheatsheetId,
    userId: availability.userId,
    data,
    db,
    visibility: availability.isPublic ? "public" : "private",
    sourceCourseId: sourceCourseId ?? undefined,
  })

  // The checkpoints duplicate the final content; keep them only while the job
  // is still resumable. A cleanup failure must not mark a finished job failed.
  try {
    await db
      .delete(cheatsheetGenerationSectionsTable)
      .where(eq(cheatsheetGenerationSectionsTable.cheatsheetId, cheatsheetId))
  } catch (error) {
    console.warn(`Failed to clean up cheatsheet checkpoints for ${cheatsheetId}`, error)
  }

  await invalidateCheatsheetCache(cheatsheetId)
  console.info(`Generated cheatsheet with id ${cheatsheetId}`)
}
