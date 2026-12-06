import type {
  SelectCheatsheetAvailability,
  SelectCheatsheetGenerationSection,
} from "~~/server/db/schema"
import type { QueueDispatcher } from "~~/server/types/queue"
import type { Database } from "~~/server/utils/db"

import { and, eq } from "drizzle-orm"
import {
  MAX_CHEATSHEET_ENTRIES,
  MAX_CHEATSHEET_SECTIONS,
} from "~~/server/constants/resource-creation"
import { cheatsheetAvailabilityTable, cheatsheetGenerationSectionsTable } from "~~/server/db/schema"
import { invalidateCheatsheetCache } from "~~/server/utils/cheatsheet-cache"
import { isRetryableGenerationError } from "~~/server/utils/generation-error"
import {
  markCheatsheetGenerationFailed,
  markCheatsheetSectionFailed,
} from "~~/server/utils/generation-status"

import type { CreateCheatsheetInput, GeneratedCheatsheet, GeneratedSectionEntry } from "./types"

import { handleGenerationProcessingError } from "./common"
import { buildCourseSectionSource } from "./helpers/cheatsheet-creation/build-course-section-source"
import {
  generateCheatsheetDescription,
  generateCheatsheetDescriptionFromCourse,
  generateCheatsheetSections,
  generateSectionEntries,
  generateSectionEntriesFromCourse,
} from "./helpers/cheatsheet-creation/generate-contents"
import { insertGeneratedCheatsheetDataToDb } from "./helpers/cheatsheet-creation/insert-generated-cheatsheet-data-to-db"

globalThis.AI_SDK_LOG_WARNINGS = false

type CheatsheetSectionPlan = {
  title: string
  description: string
  sourceChapterId?: string
}

type CheatsheetMetadata = {
  title: string
  description: string
  sections: CheatsheetSectionPlan[]
}

function assertMetadata(metadata: CheatsheetMetadata) {
  if (!metadata.title || !metadata.description || metadata.sections.length === 0) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to generate cheatsheet metadata",
      data: { retryable: false },
    })
  }
}

async function generateDirectCheatsheetMetadata(topic: string): Promise<CheatsheetMetadata> {
  const generatedTitleResult = await generateCheatsheetDescription(topic)
  const generatedSectionsResult = await generateCheatsheetSections({
    topic,
    previousMessages: generatedTitleResult[1],
  })

  const sections = generatedSectionsResult[0]
    .filter((section) => Boolean(section.title?.trim() && section.description?.trim()))
    .slice(0, MAX_CHEATSHEET_SECTIONS)

  const metadata = {
    title: generatedTitleResult[0].title.trim(),
    description: generatedTitleResult[0].description.trim(),
    sections: sections.map((section) => ({
      title: section.title.trim(),
      description: section.description.trim(),
    })),
  }

  assertMetadata(metadata)

  return metadata
}

async function loadSourceCourseForCheatsheet({
  db,
  sourceCourseId,
  userId,
}: {
  db: Database
  sourceCourseId: string
  userId: string
}) {
  const course = await db.query.coursesTable.findFirst({
    where: {
      id: sourceCourseId,
      userId,
      publishedAt: {
        isNotNull: true,
      },
    },
  })

  if (!course) {
    throw createError({
      statusCode: 404,
      statusMessage: "Source course not found",
      data: { retryable: false },
    })
  }

  const chapters = await db.query.courseChaptersTable.findMany({
    where: { courseId: course.id },
    orderBy: { order: "asc" },
  })

  if (chapters.length === 0) {
    throw createError({
      statusCode: 422,
      statusMessage: "Source course has no chapters",
      data: { retryable: false },
    })
  }

  return { course, chapters }
}

async function generateFromCourseCheatsheetMetadata({
  db,
  sourceCourseId,
  userId,
}: {
  db: Database
  sourceCourseId: string
  userId: string
}): Promise<CheatsheetMetadata> {
  const { course, chapters } = await loadSourceCourseForCheatsheet({
    db,
    sourceCourseId,
    userId,
  })

  const generatedTitleResult = await generateCheatsheetDescriptionFromCourse({
    course,
    chapters,
  })

  const metadata = {
    title: generatedTitleResult[0].title.trim(),
    description: generatedTitleResult[0].description.trim(),
    sections: chapters.slice(0, MAX_CHEATSHEET_SECTIONS).map((chapter) => ({
      title: chapter.title,
      description: chapter.description,
      sourceChapterId: chapter.id,
    })),
  }

  assertMetadata(metadata)

  return metadata
}

function normalizeEntries(
  entries: Array<{ title: string; content: string }>,
): GeneratedSectionEntry[] {
  const normalized = entries
    .map((entry) => ({
      title: entry.title?.trim() ?? "",
      content: entry.content?.trim() ?? "",
    }))
    .filter((entry) => entry.title && entry.content)
    .slice(0, MAX_CHEATSHEET_ENTRIES)
    .map((entry, index) => ({
      order: index + 1,
      ...entry,
    }))

  if (normalized.length === 0) {
    throw createError({
      statusCode: 500,
      statusMessage: "Cheatsheet section generation returned no entries",
    })
  }

  return normalized
}

async function generateEntriesForSection({
  availability,
  checkpoint,
  db,
}: {
  availability: SelectCheatsheetAvailability
  checkpoint: SelectCheatsheetGenerationSection
  db: Database
}) {
  if (checkpoint.sourceChapterId) {
    if (!availability.sourceCourseId) {
      throw createError({
        statusCode: 500,
        statusMessage: "Cheatsheet section is missing its source course",
        data: { retryable: false },
      })
    }

    const course = await db.query.coursesTable.findFirst({
      where: {
        id: availability.sourceCourseId,
        userId: availability.userId,
        publishedAt: {
          isNotNull: true,
        },
      },
    })

    if (!course) {
      throw createError({
        statusCode: 404,
        statusMessage: "Source course not found",
        data: { retryable: false },
      })
    }

    const chapter = await db.query.courseChaptersTable.findFirst({
      where: {
        id: checkpoint.sourceChapterId,
        courseId: course.id,
      },
    })

    if (!chapter) {
      throw createError({
        statusCode: 404,
        statusMessage: "Source chapter not found",
        data: { retryable: false },
      })
    }

    const subChapters = await db.query.courseSubChaptersTable.findMany({
      where: { chapterId: chapter.id },
      orderBy: { order: "asc" },
    })

    if (subChapters.length === 0) {
      throw createError({
        statusCode: 422,
        statusMessage: "Source chapter has no content",
        data: { retryable: false },
      })
    }

    const sourceContent = buildCourseSectionSource({ chapter, subChapters })
    const generatedEntriesResult = await generateSectionEntriesFromCourse({
      course,
      chapter,
      sourceContent,
    })

    return normalizeEntries(generatedEntriesResult[0])
  }

  const generatedEntriesResult = await generateSectionEntries(
    [
      `Topic: ${availability.topic}`,
      `Cheatsheet: ${availability.generatedTitle ?? availability.topic} — ${availability.generatedDescription ?? ""}`,
      `Section: ${checkpoint.title} — ${checkpoint.description}`,
    ].join("\n"),
  )

  return normalizeEntries(generatedEntriesResult[0])
}

async function finalizeCheatsheetGeneration({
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

async function dispatchNextCheatsheetSection({
  cheatsheetId,
  db,
  dispatch,
}: {
  cheatsheetId: string
  db: Database
  dispatch: QueueDispatcher
}) {
  const sections = await db.query.cheatsheetGenerationSectionsTable.findMany({
    where: { cheatsheetId },
    orderBy: { order: "asc" },
  })

  if (sections.length === 0) {
    await markCheatsheetGenerationFailed(db, cheatsheetId, "No cheatsheet sections were generated")
    return
  }

  const failedSection = sections.find((section) => section.status === "failed")

  if (failedSection) {
    await markCheatsheetGenerationFailed(
      db,
      cheatsheetId,
      failedSection.errorMessage ?? "Cheatsheet section generation failed",
    )
    return
  }

  const nextSection = sections.find((section) => section.status !== "generated")

  if (nextSection) {
    await dispatch({
      type: "generate_cheatsheet_section",
      cheatsheetId,
      order: nextSection.order,
    })
    return
  }

  await finalizeCheatsheetGeneration({ cheatsheetId, db })
}

export async function processCheatsheetCreation({
  topic,
  cheatsheetId,
  userId,
  sourceCourseId,
  db,
  dispatch,
}: CreateCheatsheetInput & { db: Database; dispatch: QueueDispatcher }) {
  try {
    const availability = await db.query.cheatsheetAvailabilityTable.findFirst({
      where: { cheatsheetId },
    })

    if (!availability || availability.status !== "in_progress") {
      return
    }

    const existingSections = await db.query.cheatsheetGenerationSectionsTable.findMany({
      where: { cheatsheetId },
      orderBy: { order: "asc" },
    })

    if (existingSections.length > 0) {
      // Metadata was committed before a crash/retry. Section messages are
      // idempotent, so resuming from the first unfinished section is safe.
      await dispatchNextCheatsheetSection({ cheatsheetId, db, dispatch })
      return
    }

    const metadata = sourceCourseId
      ? await generateFromCourseCheatsheetMetadata({ db, sourceCourseId, userId })
      : await generateDirectCheatsheetMetadata(topic)

    const checkpointRows = metadata.sections.map((section, index) => ({
      id: crypto.randomUUID(),
      cheatsheetId,
      order: index + 1,
      title: section.title,
      description: section.description,
      sourceChapterId: section.sourceChapterId ?? null,
      status: "in_progress" as const,
    }))

    await db.batch([
      db
        .update(cheatsheetAvailabilityTable)
        .set({
          status: "in_progress",
          generatedTitle: metadata.title,
          generatedDescription: metadata.description,
          errorMessage: null,
        })
        .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId)),
      ...checkpointRows.map((row) =>
        db.insert(cheatsheetGenerationSectionsTable).values(row).onConflictDoNothing(),
      ),
    ])

    console.info(`Queued ${checkpointRows.length} cheatsheet sections for ${cheatsheetId}`)

    await dispatchNextCheatsheetSection({ cheatsheetId, db, dispatch })
  } catch (error) {
    if (!isRetryableGenerationError(error)) {
      await markCheatsheetGenerationFailed(db, cheatsheetId, error)
    }

    handleGenerationProcessingError(error)
  }
}

export async function processCheatsheetSectionCreation({
  cheatsheetId,
  order,
  db,
  dispatch,
}: {
  cheatsheetId: string
  order: number
  db: Database
  dispatch: QueueDispatcher
}) {
  try {
    const availability = await db.query.cheatsheetAvailabilityTable.findFirst({
      where: { cheatsheetId },
    })

    if (!availability || availability.status !== "in_progress") {
      return
    }

    const checkpoint = await db.query.cheatsheetGenerationSectionsTable.findFirst({
      where: { cheatsheetId, order },
    })

    if (!checkpoint) {
      console.warn(`Cheatsheet generation section ${order} not found for ${cheatsheetId}`)
      return
    }

    if (checkpoint.status === "failed") {
      await markCheatsheetGenerationFailed(
        db,
        cheatsheetId,
        checkpoint.errorMessage ?? `Cheatsheet section ${order} failed`,
      )
      return
    }

    if (checkpoint.status !== "generated") {
      const entries = await generateEntriesForSection({ availability, checkpoint, db })

      await db
        .update(cheatsheetGenerationSectionsTable)
        .set({
          entries,
          status: "generated",
          errorMessage: null,
        })
        .where(
          and(
            eq(cheatsheetGenerationSectionsTable.cheatsheetId, cheatsheetId),
            eq(cheatsheetGenerationSectionsTable.order, order),
          ),
        )

      // Touch the job row so the stale-generation check sees progress.
      await db
        .update(cheatsheetAvailabilityTable)
        .set({ errorMessage: null })
        .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId))

      console.info(`Generated cheatsheet section ${order} for ${cheatsheetId}`)
    }

    await dispatchNextCheatsheetSection({ cheatsheetId, db, dispatch })
  } catch (error) {
    if (!isRetryableGenerationError(error)) {
      await markCheatsheetSectionFailed(db, cheatsheetId, order, error)
    }

    handleGenerationProcessingError(error)
  }
}
