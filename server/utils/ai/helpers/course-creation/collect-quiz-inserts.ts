import type { InsertCourseQuiz } from "~~/server/db/schema"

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

  return chapter.quizzes.reduce<InsertCourseQuiz[]>((acc, quiz) => {
    if (!quiz.question || !quiz.options || !quiz.answer || !quiz.explanation) {
      console.warn(`Invalid quiz data in chapter "${chapter.title}"`, quiz)
      return acc
    }

    acc.push({
      chapterId,
      question: quiz.question,
      options: quiz.options,
      answer: quiz.answer,
      explanation: quiz.explanation,
    })

    return acc
  }, [])
}
