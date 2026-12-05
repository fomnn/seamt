import * as v from "valibot"
import { cachedQuizzesByChapterId } from "~~/server/db/queries/quiz"

const CourseChapterQuizzesParamsSchema = v.object({
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const { chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChapterQuizzesParamsSchema, params),
  )

  const quizzes = await cachedQuizzesByChapterId(event, chapterId)

  return quizzes
})
