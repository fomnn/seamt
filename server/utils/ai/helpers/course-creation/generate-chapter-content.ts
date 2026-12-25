// oxlint-disable no-await-in-loop
import {
  COURSE_GENERATION_DEADLINE_MS,
  MAX_SUBCHAPTER_GENERATION_ATTEMPTS,
  MAX_SUBCHAPTER_HISTORY_FOR_PROMPT,
  MAX_SUBCHAPTERS_PER_CHAPTER,
  MIN_SUBCHAPTERS_PER_CHAPTER,
} from "~~/server/constants/resource-creation"
import * as prompts from "~~/server/utils/ai/prompts/course-creation-prompts"

import type { GeneratedSubChapter } from "../../types"

import { normalizeHtmlContent, normalizeText } from ".."
import { buildSubChapterUserMessage } from "./build-sub-shapter-user-message"
import { finalizeSuccessfulGeneration } from "./finalize-successful-generation"
import {
  generateChapterDescription,
  generateChapterQuizzes,
  generateSubChapter,
} from "./generate-contents"
import { handleGenerationFailure } from "./handle-generation-failure"
import { partitionUniqueSubChapters } from "./partition-unique-subchapters"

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

export async function generateChapterContent({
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

export function dedupeChapterTitles(chapters: Array<{ order: number; subject: string }>) {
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

export function buildSubchapterDedupeState(
  existingSubChapters: Array<{ title: string; content: string }>,
) {
  const seenTitleSet = new Set(
    existingSubChapters.map((subChapter) => normalizeText(subChapter.title)),
  )
  const seenContentSet = new Set(
    existingSubChapters.map((subChapter) => normalizeHtmlContent(subChapter.content)),
  )
  const previousTitlesHistory = existingSubChapters
    .slice(-MAX_SUBCHAPTER_HISTORY_FOR_PROMPT)
    .map((subChapter) => subChapter.title)

  return { seenTitleSet, seenContentSet, previousTitlesHistory }
}
