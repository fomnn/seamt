import { z } from "zod"

const QuizAttemptParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { chapterId } = await getValidatedRouterParams(event, QuizAttemptParamsSchema.parse)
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
