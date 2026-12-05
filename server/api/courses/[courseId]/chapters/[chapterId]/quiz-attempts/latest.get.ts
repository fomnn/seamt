import * as v from "valibot"

const QuizAttemptParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(QuizAttemptParamsSchema, params),
  )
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
