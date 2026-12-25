import type {
  SelectCheatsheetAvailability,
  SelectCheatsheetGenerationSection,
} from "~~/server/db/schema"
import type { QueueDispatcher } from "~~/server/types/queue"
import type { Database } from "~~/server/utils/db"

import { and, eq, isNull, lte, or } from "drizzle-orm"
import {
  CHEATSHEET_SECTION_LEASE_MS,
  MAX_CHEATSHEET_ENTRIES,
  MAX_CHEATSHEET_SECTIONS,
} from "~~/server/constants/resource-creation"
import { cheatsheetAvailabilityTable, cheatsheetGenerationSectionsTable } from "~~/server/db/schema"
import { isRetryableGenerationError } from "~~/server/utils/generation-error"
import {
  markCheatsheetGenerationFailed,
  markCheatsheetSectionFailed,
} from "~~/server/utils/generation-status"

import type { CreateCheatsheetInput, GeneratedSectionEntry } from "./types"

import { handleGenerationProcessingError } from "./common"
import {
  buildCourseSectionSource,
  finalizeCheatsheetGeneration,
  generateCheatsheetDescription,
  generateCheatsheetDescriptionFromCourse,
  generateCheatsheetSections,
  generateSectionEntries,
  generateSectionEntriesFromCourse,
} from "./helpers/cheatsheet-creation"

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

  const now = Date.now()
  const hasActiveLease = sections.some(
    (section) =>
      section.status === "in_progress" &&
      section.leaseExpiresAt !== null &&
      section.leaseExpiresAt.getTime() > now,
  )

  // Another delivery is already generating the next section; it will dispatch
  // the following one once it commits its result.
  if (hasActiveLease) {
    return
  }

  const nextSection = sections.find((section) => section.status === "in_progress")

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
  let claimToken: string | undefined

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

    if (checkpoint.status === "generated") {
      // A redelivered message after another delivery generated this section
      // must not dispatch the next section a second time.
      return
    }

    const now = new Date()
    const token = crypto.randomUUID()
    const claimed = await db
      .update(cheatsheetGenerationSectionsTable)
      .set({
        claimToken: token,
        leaseExpiresAt: new Date(now.getTime() + CHEATSHEET_SECTION_LEASE_MS),
      })
      .where(
        and(
          eq(cheatsheetGenerationSectionsTable.cheatsheetId, cheatsheetId),
          eq(cheatsheetGenerationSectionsTable.order, order),
          eq(cheatsheetGenerationSectionsTable.status, "in_progress"),
          or(
            isNull(cheatsheetGenerationSectionsTable.leaseExpiresAt),
            lte(cheatsheetGenerationSectionsTable.leaseExpiresAt, now),
          ),
        ),
      )
      .returning({ id: cheatsheetGenerationSectionsTable.id })

    if (claimed.length === 0) {
      return
    }

    claimToken = token

    const entries = await generateEntriesForSection({ availability, checkpoint, db })

    const updated = await db
      .update(cheatsheetGenerationSectionsTable)
      .set({
        entries,
        status: "generated",
        errorMessage: null,
        claimToken: null,
        leaseExpiresAt: null,
      })
      .where(
        and(
          eq(cheatsheetGenerationSectionsTable.cheatsheetId, cheatsheetId),
          eq(cheatsheetGenerationSectionsTable.order, order),
          eq(cheatsheetGenerationSectionsTable.status, "in_progress"),
          eq(cheatsheetGenerationSectionsTable.claimToken, token),
        ),
      )
      .returning({ id: cheatsheetGenerationSectionsTable.id })

    if (updated.length === 0) {
      console.warn(`Cheatsheet section ${order} for ${cheatsheetId} lost its claim`)
      return
    }

    // Touch the job row so the stale-generation check sees progress.
    await db
      .update(cheatsheetAvailabilityTable)
      .set({ errorMessage: null })
      .where(
        and(
          eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId),
          eq(cheatsheetAvailabilityTable.status, "in_progress"),
        ),
      )

    console.info(`Generated cheatsheet section ${order} for ${cheatsheetId}`)

    await dispatchNextCheatsheetSection({ cheatsheetId, db, dispatch })
  } catch (error) {
    if (!isRetryableGenerationError(error)) {
      await markCheatsheetSectionFailed(db, cheatsheetId, order, error, claimToken)
    }

    handleGenerationProcessingError(error)
  }
}
