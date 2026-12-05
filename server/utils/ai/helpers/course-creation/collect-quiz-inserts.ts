import type { InsertCourseQuiz } from "~~/server/db/schema"

import { MAX_QUIZZES_PER_CHAPTER } from "~~/server/constants/resource-creation"

import type { GeneratedChapter } from "../../course-creation"

export function collectQuizInserts({
  chapter,
  chapterId,
}: {
  chapter: GeneratedChapter
  chapterId: string
}): InsertCourseQuiz[] {
  if (!chapter.quizzes || !Array.isArray(chapter.quizzes)) {
    console.warn(`Chapter "${chapter.title}" has no quizzes or invalid quizzes format`)
    throw createError({
      statusCode: 400,
      message: `Chapter "${chapter.title}" has no quizzes or invalid quizzes format`,
    })
  }

  const quizzes: InsertCourseQuiz[] = []

  for (const quiz of chapter.quizzes) {
    const hasValidShape =
      quiz.question &&
      quiz.explanation &&
      typeof quiz.answer === "string" &&
      Array.isArray(quiz.options) &&
      quiz.options.length === 4 &&
      quiz.options.includes(quiz.answer)

    if (!hasValidShape) {
      console.warn(`Skipping invalid quiz in chapter "${chapter.title}"`, quiz)
      continue
    }

    quizzes.push({
      chapterId,
      question: quiz.question,
      options: quiz.options,
      answer: quiz.answer,
      explanation: quiz.explanation,
    })

    if (quizzes.length >= MAX_QUIZZES_PER_CHAPTER) {
      break
    }
  }

  if (quizzes.length === 0) {
    console.warn(`Chapter "${chapter.title}" produced no valid quizzes`)
  }

  return quizzes
}
