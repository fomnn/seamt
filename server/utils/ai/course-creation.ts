// oxlint-disable no-await-in-loop
import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
import {
  COURSE_GENERATION_DEADLINE_MS,
  MAX_SUBCHAPTERS_PER_CHAPTER,
  MAX_SUBCHAPTER_GENERATION_ATTEMPTS,
  MIN_SUBCHAPTERS_PER_CHAPTER,
} from "~~/server/constants/resource-creation"
import * as prompts from "~~/server/utils/ai/prompts/course-creation-prompts"

import type { GeneratedSubChapter } from "./types"

import { courseAvailabilityTable } from "../../db/schema"
import { handleGenerationProcessingError } from "./common"
import { normalizeHtmlContent, normalizeText } from "./helpers"
import {
  buildSubChapterUserMessage,
  finalizeSuccessfulGeneration,
  generateChapterDescription,
  generateChapterQuizzes,
  generateCourseMetadata,
  generateSubChapter,
  handleGenerationFailure,
  insertGeneratedCourseDataToDb,
  partitionUniqueSubChapters,
} from "./helpers/course-creation"

globalThis.AI_SDK_LOG_WARNINGS = false

function assertWithinDeadline(deadline: number) {
  if (Date.now() > deadline) {
    throw createError({
      statusCode: 500,
      statusMessage: `Course generation exceeded its ${COURSE_GENERATION_DEADLINE_MS / 60_000} minute budget`,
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
  })
}

async function generateChapterContent({
  chapterTitle,
  chapterIndex,
  totalChapters,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
  deadline,
}: {
  chapterTitle: { subject: string }
  chapterIndex: number
  totalChapters: number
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

  console.log(`Generated chapter ${chapterIndex + 1} of ${totalChapters}`)

  return {
    order: chapterIndex + 1,
    description: chapterDescriptionResult[0].description,
    title: chapterTitle.subject,
    subChapters,
    quizzes: quizzesResult[0],
  }
}

export type GeneratedChapter = Awaited<ReturnType<typeof generateChapterContent>>
export type GeneratedCourse = {
  course: { topic: string; description: string }
  chapters: GeneratedChapter[]
}

async function generateAllChapters({
  chapterTitles,
  deadline,
}: {
  chapterTitles: Array<{ subject: string }>
  deadline: number
}): Promise<GeneratedChapter[]> {
  const chapters: GeneratedChapter[] = []
  const seenTitleSet = new Set<string>()
  const seenContentSet = new Set<string>()
  const previousTitlesHistory: string[] = []

  for (const [index, chapterTitle] of chapterTitles.entries()) {
    if (!chapterTitle) {
      console.error(`Chapter title ${index + 1} is missing`)
      continue
    }

    assertWithinDeadline(deadline)

    try {
      const chapter = await generateChapterContent({
        chapterTitle,
        chapterIndex: index,
        totalChapters: chapterTitles.length,
        seenTitleSet,
        seenContentSet,
        previousTitlesHistory,
        deadline,
      })

      chapters.push(chapter)
    } catch (error) {
      console.error(`Failed to generate chapter ${index + 1}: ${chapterTitle?.subject}`, error)
      throw error
    }
  }

  return chapters
}

export async function generateCourse(
  topic: string,
  { deadline = Date.now() + COURSE_GENERATION_DEADLINE_MS } = {},
): Promise<GeneratedCourse> {
  const metadata = await generateCourseMetadata(topic)

  const chapters = await generateAllChapters({
    chapterTitles: metadata.chapterTitles,
    deadline,
  })

  return {
    course: {
      topic,
      description: metadata.description,
    },
    chapters,
  }
}

export async function processCourseCreation({
  topic,
  courseId,
  userId,
  visibility,
  db,
}: CreateCourseInput & { db: Database }) {
  try {
    console.info(`Processing course creation for topic ${topic}`)
    const generatedCourseData = await generateCourse(topic)
    console.log(`Generated ${generatedCourseData.chapters.length} chapters with subchapters`)

    if (!generatedCourseData.chapters || generatedCourseData.chapters.length === 0) {
      throw createError({ statusCode: 500, message: "No chapters generated" })
    }

    await insertGeneratedCourseDataToDb({
      courseId,
      userId,
      data: generatedCourseData,
      db,
      visibility,
    })

    console.log(`Generated course with id ${courseId} and topic ${topic}`)
  } catch (error) {
    try {
      await db
        .update(courseAvailabilityTable)
        .set({
          status: "failed",
        })
        .where(eq(courseAvailabilityTable.courseId, courseId))
      console.error(`Updated course ${courseId} status to failed`)
    } catch (updateError) {
      console.error("Failed to update course availability status", updateError)
    }

    handleGenerationProcessingError(error)
  }
}
