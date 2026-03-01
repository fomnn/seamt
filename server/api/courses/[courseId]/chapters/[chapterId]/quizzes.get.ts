import { z } from "zod"
import { cachedQuizzesByChapterId } from "~~/server/db/queries/quiz"

const CourseChapterQuizzesParamsSchema = z.object({
  chapterId: z.string(),
})

export default eventHandler(async (event) => {
  const { chapterId } = await getValidatedRouterParams(
    event,
    CourseChapterQuizzesParamsSchema.parse,
  )

  const quizzes = await cachedQuizzesByChapterId(event, chapterId)

  return quizzes
})
