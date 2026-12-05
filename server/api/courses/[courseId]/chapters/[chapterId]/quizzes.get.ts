import * as v from "valibot"
import { cachedChapter } from "~~/server/db/queries/chapter"
import { cachedQuizzesByChapterId } from "~~/server/db/queries/quiz"

const CourseChapterQuizzesParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const { courseId, chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChapterQuizzesParamsSchema, params),
  )

  const chapter = await cachedChapter(event, chapterId)

  if (!chapter || chapter.courseId !== courseId) {
    throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
  }

  await requireVisibleCourse(event, courseId)

  const quizzes = await cachedQuizzesByChapterId(event, chapterId)

  return quizzes
})
