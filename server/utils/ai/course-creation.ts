// oxlint-disable no-await-in-loop
import type { QueueDispatcher } from "~~/server/types/queue"
import type { Database } from "~~/server/utils/db"

import { and, eq, ne } from "drizzle-orm"
import {
  COURSE_GENERATION_DEADLINE_MS,
  MAX_CHAPTERS_PER_COURSE,
  MAX_SUBCHAPTERS_PER_CHAPTER,
  MAX_SUBCHAPTER_GENERATION_ATTEMPTS,
  MAX_SUBCHAPTER_HISTORY_FOR_PROMPT,
  MIN_SUBCHAPTERS_PER_CHAPTER,
} from "~~/server/constants/resource-creation"
import * as prompts from "~~/server/utils/ai/prompts/course-creation-prompts"
import { invalidateCourseCaches } from "~~/server/utils/course-cache"
import { isRetryableGenerationError } from "~~/server/utils/generation-error"
import {
  markCourseChapterFailed,
  markCourseGenerationFailed,
} from "~~/server/utils/generation-status"

import type { CreateCourseInput, GeneratedSubChapter } from "./types"

import {
  courseAvailabilityTable,
  courseChaptersTable,
  courseGenerationChaptersTable,
  coursesTable,
  courseSubChaptersTable,
} from "../../db/schema"
import { handleGenerationProcessingError } from "./common"
import { normalizeHtmlContent, normalizeText } from "./helpers"
import {
  buildCourseInsert,
  buildSubChapterUserMessage,
  finalizeSuccessfulGeneration,
  generateChapterDescription,
  generateChapterQuizzes,
  generateCourseMetadata,
  generateSubChapter,
  handleGenerationFailure,
  insertGeneratedChapterDataToDb,
  partitionUniqueSubChapters,
} from "./helpers/course-creation"

globalThis.AI_SDK_LOG_WARNINGS = false

function assertWithinDeadline(deadline: number) {
  if (Date.now() > deadline) {
    throw createError({
      statusCode: 500,
      statusMessage: `Chapter generation exceeded its ${COURSE_GENERATION_DEADLINE_MS / 60_000} minute budget`,
      data: { retryable: false },
    })
  }
}

async function generateUniqueSubChapters({
  chapterTitle,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
  deadline,
}: {
  chapterTitle: string
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
  previousTitlesHistory: string[]
  deadline: number
}) {
  const acceptedSubChapters: GeneratedSubChapter[] = []
  const acceptedTitleSet = new Set<string>()
  const acceptedContentSet = new Set<string>()
  let retryInstruction = ""

  for (let attempt = 0; attempt < MAX_SUBCHAPTER_GENERATION_ATTEMPTS; attempt++) {
    assertWithinDeadline(deadline)

    const userMessage = buildSubChapterUserMessage({
      chapterSubject: chapterTitle,
      previousTitles: previousTitlesHistory,
      retryInstruction: retryInstruction || undefined,
    })

    const [generated] = await generateSubChapter({
      userMessage,
      systemMessage: prompts.generateChapterContentsPrompt,
      attempt,
    })

    const { unique, duplicates } = partitionUniqueSubChapters({
      generated,
      seenTitleSet,
      seenContentSet,
    })

    const rejected = [...duplicates]

    for (const subChapter of unique) {
      const normalizedTitle = normalizeText(subChapter.title)
      const normalizedContent = normalizeHtmlContent(subChapter.content)

      if (acceptedTitleSet.has(normalizedTitle) || acceptedContentSet.has(normalizedContent)) {
        rejected.push(subChapter)
        continue
      }

      acceptedSubChapters.push(subChapter)
      acceptedTitleSet.add(normalizedTitle)
      acceptedContentSet.add(normalizedContent)
    }

    if (acceptedSubChapters.length >= MIN_SUBCHAPTERS_PER_CHAPTER) {
      // Only register subchapters once the chapter is actually good enough, so a
      // failed attempt does not poison the dedup sets for the retry.
      const finalSubChapters = acceptedSubChapters.slice(0, MAX_SUBCHAPTERS_PER_CHAPTER)

      finalizeSuccessfulGeneration({
        acceptedSubChapters: finalSubChapters,
        seenTitleSet,
        seenContentSet,
        previousTitlesHistory,
      })

      return finalSubChapters
    }

    retryInstruction = handleGenerationFailure({
      chapterTitle,
      attempt,
      duplicates: rejected,
      unique: acceptedSubChapters,
    })
  }

  throw createError({
    statusCode: 500,
    statusMessage: `Failed to generate enough unique subchapters for chapter "${chapterTitle}" after ${MAX_SUBCHAPTER_GENERATION_ATTEMPTS} attempts`,
    data: { retryable: false },
  })
}

async function generateChapterContent({
  chapterTitle,
  chapterIndex,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
  deadline,
}: {
  chapterTitle: { subject: string }
  chapterIndex: number
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
  previousTitlesHistory: string[]
  deadline: number
}) {
  assertWithinDeadline(deadline)

  const chapterDescriptionResult = await generateChapterDescription({
    chapterTitle: chapterTitle.subject,
  })

  const subChapters = await generateUniqueSubChapters({
    chapterTitle: chapterTitle.subject,
    seenTitleSet,
    seenContentSet,
    previousTitlesHistory,
    deadline,
  })

  const quizzesResult = await generateChapterQuizzes({ subChapters })

  return {
    order: chapterIndex + 1,
    title: chapterTitle.subject,
    description: chapterDescriptionResult[0].description,
    subChapters,
    quizzes: quizzesResult[0],
  }
}

export type GeneratedChapter = Awaited<ReturnType<typeof generateChapterContent>>
export type GeneratedCourse = {
  course: { topic: string; description: string }
  chapters: GeneratedChapter[]
}

function dedupeChapterTitles(chapters: Array<{ order: number; subject: string }>) {
  const seen = new Set<string>()

  return chapters
    .toSorted((a, b) => a.order - b.order)
    .filter((chapter) => {
      const subject = chapter.subject?.trim()

      if (!subject) {
        return false
      }

      const key = normalizeText(subject)

      if (seen.has(key)) {
        return false
      }

      seen.add(key)
      return true
    })
    .map((chapter) => ({ subject: chapter.subject.trim() }))
}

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

async function continueCourseGeneration({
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

export async function processCourseCreation({
  topic,
  courseId,
  userId,
  visibility,
  db,
  dispatch,
}: CreateCourseInput & { db: Database; dispatch: QueueDispatcher }) {
  try {
    const availability = await db.query.courseAvailabilityTable.findFirst({
      where: { courseId },
    })

    if (!availability || availability.status !== "in_progress") {
      return
    }

    const existingCourse = await db.query.coursesTable.findFirst({
      where: { id: courseId },
      columns: { id: true },
    })

    if (existingCourse) {
      // Metadata was committed before a crash/retry. Duplicate chapter messages
      // are idempotent, so (re)queueing the first chapter is safe.
      await dispatch({
        type: "generate_course_chapter",
        courseId,
        order: 1,
        userId,
        visibility,
      })
      return
    }

    console.info(`Processing course metadata for topic ${topic}`)
    const metadata = await generateCourseMetadata(topic)
    const chapterTitles = dedupeChapterTitles(metadata.chapterTitles).slice(
      0,
      MAX_CHAPTERS_PER_COURSE,
    )

    if (chapterTitles.length === 0) {
      throw createError({
        statusCode: 500,
        statusMessage: "No chapters generated",
        data: { retryable: false },
      })
    }

    const generationChapters = chapterTitles.map((chapter, index) => ({
      id: crypto.randomUUID(),
      courseId,
      order: index + 1,
      title: chapter.subject,
      status: "in_progress" as const,
    }))
    const courseDataToInsert = buildCourseInsert({
      courseId,
      userId,
      course: { topic, description: metadata.description },
    })

    await db.batch([
      db
        .insert(coursesTable)
        .values({
          ...courseDataToInsert,
          isPublic: visibility === "public",
          publishedAt: null,
        })
        .onConflictDoNothing(),
      ...generationChapters.map((chapter) =>
        db.insert(courseGenerationChaptersTable).values(chapter).onConflictDoNothing(),
      ),
      db
        .update(courseAvailabilityTable)
        .set({ status: "in_progress", errorMessage: null })
        .where(eq(courseAvailabilityTable.courseId, courseId)),
    ])

    console.log(`Queued ${generationChapters.length} chapters for course ${courseId}`)

    await dispatch({
      type: "generate_course_chapter",
      courseId,
      order: 1,
      userId,
      visibility,
    })
  } catch (error) {
    if (!isRetryableGenerationError(error)) {
      await markCourseGenerationFailed(db, courseId, error)
    }

    handleGenerationProcessingError(error)
  }
}

export async function processCourseChapterCreation({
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
  try {
    const availability = await db.query.courseAvailabilityTable.findFirst({
      where: { courseId },
    })

    if (!availability || availability.status !== "in_progress") {
      return
    }

    const generationChapters = await db.query.courseGenerationChaptersTable.findMany({
      where: { courseId },
      orderBy: { order: "asc" },
    })
    const generationChapter = generationChapters.find((chapter) => chapter.order === order)

    if (!generationChapter) {
      console.warn(`Generation chapter ${order} not found for course ${courseId}`)
      return
    }

    if (generationChapter.status === "failed") {
      await markCourseGenerationFailed(
        db,
        courseId,
        generationChapter.errorMessage ?? "Chapter generation failed",
      )
      return
    }

    const course = await db.query.coursesTable.findFirst({
      where: { id: courseId },
    })

    if (!course) {
      await markCourseGenerationFailed(db, courseId, "Course row not found")
      return
    }

    if (generationChapter.status !== "generated") {
      const deadline = Date.now() + COURSE_GENERATION_DEADLINE_MS
      const existingSubChapters = await db
        .select({
          title: courseSubChaptersTable.title,
          content: courseSubChaptersTable.content,
        })
        .from(courseSubChaptersTable)
        .innerJoin(
          courseChaptersTable,
          eq(courseSubChaptersTable.chapterId, courseChaptersTable.id),
        )
        .where(
          and(
            eq(courseChaptersTable.courseId, courseId),
            ne(courseChaptersTable.id, generationChapter.id),
          ),
        )

      const seenTitleSet = new Set(
        existingSubChapters.map((subChapter) => normalizeText(subChapter.title)),
      )
      const seenContentSet = new Set(
        existingSubChapters.map((subChapter) => normalizeHtmlContent(subChapter.content)),
      )
      const previousTitlesHistory = existingSubChapters
        .slice(-MAX_SUBCHAPTER_HISTORY_FOR_PROMPT)
        .map((subChapter) => subChapter.title)

      const chapter = await generateChapterContent({
        chapterTitle: { subject: generationChapter.title },
        chapterIndex: order - 1,
        seenTitleSet,
        seenContentSet,
        previousTitlesHistory,
        deadline,
      })

      await insertGeneratedChapterDataToDb({
        chapterId: generationChapter.id,
        courseId,
        chapter,
        db,
      })

      console.log(
        `Generated chapter ${order} of ${generationChapters.length} for course ${courseId}`,
      )
    }

    await continueCourseGeneration({
      courseId,
      order,
      userId,
      visibility,
      db,
      dispatch,
    })
  } catch (error) {
    if (!isRetryableGenerationError(error)) {
      await markCourseChapterFailed(db, courseId, order, error)
    }

    handleGenerationProcessingError(error)
  }
}
