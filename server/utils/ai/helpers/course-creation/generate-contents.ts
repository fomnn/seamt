import { MAX_QUIZ_CONTEXT_CHARS_PER_SUBCHAPTER } from "~~/server/constants/resource-creation"

import type { GeneratedSubChapter } from "../../types"

const htmlTagRegex = /<[^>]+>/gu
const whitespaceRegex = /\s+/gu

function toQuizContext(content: string) {
  const plainText = content.replace(htmlTagRegex, " ").replace(whitespaceRegex, " ").trim()

  return plainText.length > MAX_QUIZ_CONTEXT_CHARS_PER_SUBCHAPTER
    ? `${plainText.slice(0, MAX_QUIZ_CONTEXT_CHARS_PER_SUBCHAPTER)}…`
    : plainText
}

export async function generateChapterQuizzes({
  subChapters,
}: {
  subChapters: GeneratedSubChapter[]
}) {
  const userMessage = subChapters
    .map(
      (subChapter) => `title: ${subChapter.title}\ncontent: ${toQuizContext(subChapter.content)}`,
    )
    .join("\n\n")

  return await generateAI({
    objectSchema: GenerateChapterQuizzesOutputSchema,
    systemMessage: generateChapterQuizzesPrompt,
    userMessage,
    label: "chapter quizzes",
  })
}

export async function generateSubChapter({
  userMessage,
  systemMessage,
  attempt,
}: {
  userMessage: string
  systemMessage: string
  attempt: number
}) {
  const subChaptersResult = await generateAI({
    objectSchema: GenerateChapterContentsOutputSchema,
    userMessage,
    systemMessage,
    label: attempt === 0 ? "chapter contents" : `chapter contents retry ${attempt}`,
  })

  return subChaptersResult
}

export async function generateCourseMetadata(topic: string) {
  const courseDescriptionResult = await generateAI({
    objectSchema: GenerateCourseDescriptionOutputSchema,
    userMessage: topic,
    systemMessage: generateCourseDescriptionPrompt,
    label: "course description",
  })

  const chapterTitlesResult = await generateAI({
    objectSchema: GenerateChapterListOutputSchema,
    userMessage: topic,
    systemMessage: generateChapterListPrompt,
    label: "chapter list",
  })

  if (!chapterTitlesResult[0] || chapterTitlesResult[0].length === 0) {
    throw createError({ statusCode: 400, message: "Failed to generate chapter list" })
  }

  return {
    description: courseDescriptionResult[0].description,
    chapterTitles: chapterTitlesResult[0],
  }
}

export async function generateChapterDescription({ chapterTitle }: { chapterTitle: string }) {
  return await generateAI({
    objectSchema: GenerateChapterDescriptionOutputSchema,
    userMessage: chapterTitle,
    systemMessage: generateChapterDescriptionPrompt,
    label: "chapter description",
  })
}
