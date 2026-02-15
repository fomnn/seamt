import type { ModelMessage } from "ai"

import { eq } from "drizzle-orm"
import { MAX_SUBCHAPTER_GENERATION_ATTEMPTS } from "~~/server/constants/resource-creation"
import db from "~~/server/db"
import * as prompts from "~~/server/utils/ai/prompts/course-creation-prompts"

import { courseAvailabilityTable } from "../../db/schema"
import { buildSubChapterUserMessage, handleGenerationProcessingError } from "./common"
import { finalizeSuccessfulGeneration } from "./helpers/course-creation/finalize-successful-generation"
import {
  generateChapterDescription,
  generateChapterQuizzes,
  generateCourseMetadata,
  generateSubChapter,
} from "./helpers/course-creation/generate-contents"
import { isGenerationSucceeded } from "./helpers/course-creation/generation-success-check"
import { handleGenerationFailure } from "./helpers/course-creation/handle-generation-failure"
import { insertGeneratedCourseDataToDb } from "./helpers/course-creation/insert-generated-course-data-to-db"
import { partitionUniqueSubChapters } from "./helpers/course-creation/partition-unique-subchapters"
import { SubChapterAttemptParams, SubChapterAttemptResult } from "./types"

globalThis.AI_SDK_LOG_WARNINGS = false

async function getSubChapterGeneration({
  chapterTitle,
  previousTitlesHistory,
  retryInstruction,
  lastMessages,
  attempt,
  seenTitleSet,
  seenContentSet,
}: {
  chapterTitle: string
  previousTitlesHistory: string[]
  retryInstruction: string
  lastMessages: ModelMessage[]
  attempt: number
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
}) {
  const userMessage = buildSubChapterUserMessage({
    chapterSubject: chapterTitle,
    previousTitles: previousTitlesHistory,
    retryInstruction: retryInstruction || undefined,
  })

  const subChaptersResult = await generateSubChapter({
    userMessage,
    systemMessage: prompts.generateChapterContentsPrompt,
    previousMessages: lastMessages,
    attempt,
  })

  const { unique, duplicates } = partitionUniqueSubChapters({
    generated: subChaptersResult[0],
    seenTitleSet,
    seenContentSet,
  })

  return { unique, duplicates, messages: subChaptersResult[1] }
}

async function runSubChapterAttempt({
  chapterTitle,
  previousTitlesHistory,
  retryInstruction,
  lastMessages,
  attempt,
  seenTitleSet,
  seenContentSet,
}: SubChapterAttemptParams): Promise<SubChapterAttemptResult> {
  const { unique, duplicates, messages } = await getSubChapterGeneration({
    chapterTitle,
    previousTitlesHistory,
    retryInstruction,
    lastMessages,
    attempt,
    seenTitleSet,
    seenContentSet,
  })

  const payload = finalizeSuccessfulGeneration({
    unique,
    seenTitleSet,
    seenContentSet,
    previousTitlesHistory,
    messages,
  })

  if (isGenerationSucceeded(unique, duplicates)) {
    return {
      success: true as const,
      payload,
    }
  }

  return {
    success: false as const,
    messages,
    retryInstruction: handleGenerationFailure({
      chapterTitle,
      attempt,
      duplicates,
      unique,
    }),
  }
}

async function generateUniqueSubChapters({
  chapterTitle,
  previousMessages,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
}: {
  chapterTitle: string
  previousMessages: ModelMessage[]
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
  previousTitlesHistory: string[]
}) {
  const attemptGeneration = async (
    attempt: number,
    retryInstruction: string,
    lastMessages: ModelMessage[],
  ): Promise<ReturnType<typeof finalizeSuccessfulGeneration>> => {
    if (attempt >= MAX_SUBCHAPTER_GENERATION_ATTEMPTS) {
      throw createError({
        statusCode: 500,
        message: `Failed to generate unique subchapters for chapter "${chapterTitle}" after ${MAX_SUBCHAPTER_GENERATION_ATTEMPTS} attempts`,
      })
    }

    const result = await runSubChapterAttempt({
      chapterTitle,
      previousTitlesHistory,
      retryInstruction,
      lastMessages,
      attempt,
      seenTitleSet,
      seenContentSet,
    })

    if (result.success) {
      return result.payload
    }

    return attemptGeneration(attempt + 1, result.retryInstruction, result.messages)
  }

  return await attemptGeneration(0, "", previousMessages)
}

async function generateChapterContent({
  chapterTitle,
  chapterIndex,
  totalChapters,
  previousMessages,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
}: {
  chapterTitle: { subject: string }
  chapterIndex: number
  totalChapters: number
  previousMessages: ModelMessage[]
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
  previousTitlesHistory: string[]
}) {
  const chapterDescriptionResult = await generateChapterDescription({
    chapterTitle: chapterTitle.subject,
    previousMessages,
  })

  const [subChapters, subChapterMessages] = await generateUniqueSubChapters({
    chapterTitle: chapterTitle.subject,
    previousMessages: chapterDescriptionResult[1],
    seenTitleSet,
    seenContentSet,
    previousTitlesHistory,
  })

  const quizzesResult = await generateChapterQuizzes({
    subChapters,
    previousMessages: subChapterMessages,
  })

  logger.success(`Generated chapter ${chapterIndex + 1} of ${totalChapters}`)

  return {
    chapter: {
      order: chapterIndex + 1,
      description: chapterDescriptionResult[0].description,
      title: chapterTitle.subject,
      subChapters,
      quizzes: quizzesResult[0],
    },
    messages: quizzesResult[1],
  }
}

export type GeneratedChapter = Awaited<ReturnType<typeof generateChapterContent>>["chapter"]
type GeneratedCourse = {
  course: { topic: string; description: string }
  chapters: GeneratedChapter[]
}

async function generateAllChapters({
  chapterTitles,
  initialMessages,
}: {
  chapterTitles: Array<{ subject: string }>
  initialMessages: ModelMessage[]
}): Promise<GeneratedChapter[]> {
  const chapters: GeneratedChapter[] = []
  const seenTitleSet = new Set<string>()
  const seenContentSet = new Set<string>()
  const previousTitlesHistory: string[] = []

  await chapterTitles.reduce<Promise<ModelMessage[]>>(
    async (messagesPromise, chapterTitle, index) => {
      const previousMessages = await messagesPromise

      if (!chapterTitle) {
        console.error(`Chapter title ${index + 1} is missing`)
        return previousMessages
      }

      try {
        const result = await generateChapterContent({
          chapterTitle,
          chapterIndex: index,
          totalChapters: chapterTitles.length,
          previousMessages,
          seenTitleSet,
          seenContentSet,
          previousTitlesHistory,
        })

        chapters.push(result.chapter)
        return result.messages
      } catch (error) {
        console.error(`Failed to generate chapter ${index + 1}: ${chapterTitle?.subject}`, error)
        throw error
      }
    },
    Promise.resolve(initialMessages),
  )

  return chapters
}

export async function generateCourse(topic: string): Promise<GeneratedCourse> {
  const metadata = await generateCourseMetadata(topic)

  const chapters = await generateAllChapters({
    chapterTitles: metadata.chapterTitles,
    initialMessages: metadata.messages,
  })

  return {
    course: {
      topic,
      description: metadata.description,
    },
    chapters,
  }
}

export async function processCourseCreation({ topic, courseId, userId }: CreateCourseInput) {
  try {
    const generatedCourseData = await generateCourse(topic)
    logger.success(`Generated ${generatedCourseData.chapters.length} chapters with subchapters`)

    if (!generatedCourseData.chapters || generatedCourseData.chapters.length === 0) {
      throw createError({ statusCode: 500, message: "No chapters generated" })
    }

    await insertGeneratedCourseDataToDb({ courseId, userId, data: generatedCourseData })

    logger.success(`Generated course with id ${courseId} and topic ${topic}`)
  } catch (error) {
    try {
      await db
        .update(courseAvailabilityTable)
        .set({
          status: "failed",
        })
        .where(eq(courseAvailabilityTable.courseId, courseId))
      logger.error(`Updated course ${courseId} status to failed`)
    } catch (updateError) {
      console.error("Failed to update course availability status", updateError)
    }

    handleGenerationProcessingError(error)
  }
}
