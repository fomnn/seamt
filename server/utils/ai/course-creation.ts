// oxlint-disable no-await-in-loop
import type { QueueDispatcher } from "~~/server/types/queue"
import type { Database } from "~~/server/utils/db"

import { and, eq, ne } from "drizzle-orm"
import {
  COURSE_GENERATION_DEADLINE_MS,
  MAX_CHAPTERS_PER_COURSE,
} from "~~/server/constants/resource-creation"
import { isRetryableGenerationError } from "~~/server/utils/generation-error"
import {
  markCourseChapterFailed,
  markCourseGenerationFailed,
} from "~~/server/utils/generation-status"

import type { CreateCourseInput } from "./types"

import {
  courseAvailabilityTable,
  courseChaptersTable,
  courseGenerationChaptersTable,
  coursesTable,
  courseSubChaptersTable,
} from "../../db/schema"
import { handleGenerationProcessingError } from "./common"
import {
  buildCourseInsert,
  buildSubchapterDedupeState,
  continueCourseGeneration,
  dedupeChapterTitles,
  generateChapterContent,
  generateCourseMetadata,
  insertGeneratedChapterDataToDb,
} from "./helpers/course-creation"

globalThis.AI_SDK_LOG_WARNINGS = false

export type GeneratedChapter = Awaited<ReturnType<typeof generateChapterContent>>
export type GeneratedCourse = {
  course: { topic: string; description: string }
  chapters: GeneratedChapter[]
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

      const { seenTitleSet, seenContentSet, previousTitlesHistory } =
        buildSubchapterDedupeState(existingSubChapters)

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
