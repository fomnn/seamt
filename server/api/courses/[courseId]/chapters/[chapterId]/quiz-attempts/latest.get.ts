import * as v from "valibot"
import { cachedChapter } from "~~/server/db/queries/chapter"

const QuizAttemptParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { courseId, chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(QuizAttemptParamsSchema, params),
  )

  const chapter = await cachedChapter(event, chapterId)

  if (!chapter || chapter.courseId !== courseId) {
    throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
  }

  await requireVisibleCourse(event, courseId)

  const { user } = await getUserSession(event)

  if (!user) {
    return null
  }

  const attempts = await db.query.quizAttemptsTable.findMany({
    where: {
      userId: user.id,
      chapterId,
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  return attempts[0] ?? null
})
