import { chapterProgressTable, quizAttemptsTable } from "#server/db/schema"
import { eq } from "drizzle-orm"
import * as v from "valibot"

const QuizAttemptParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

const QuizAttemptBodySchema = v.object({
  answers: v.array(
    v.object({
      quizId: v.string(),
      answer: v.string(),
    }),
  ),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { courseId, chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(QuizAttemptParamsSchema, params),
  )
  const { answers } = await readValidatedBody(event, (body) => v.parse(QuizAttemptBodySchema, body))
  const { user } = await requireUserSession(event)

  const quizzes = await db.query.courseQuizzesTable.findMany({
    where: {
      chapterId,
    },
  })

  if (!quizzes.length) {
    throw createError({
      statusCode: 404,
      statusMessage: "No quizzes found for this chapter",
    })
  }

  const quizzesById = new Map(quizzes.map((quiz) => [quiz.id, quiz]))

  const results = answers.map(({ quizId, answer }) => {
    const quiz = quizzesById.get(quizId)

    return {
      quizId,
      correct: quiz ? quiz.answer === answer : false,
      correctAnswer: quiz?.answer ?? null,
      explanation: quiz?.explanation ?? null,
    }
  })

  const score = results.filter((result) => result.correct).length

  const [attempt] = await db
    .insert(quizAttemptsTable)
    .values({
      userId: user.id,
      courseId,
      chapterId,
      score,
      total: quizzes.length,
      answers,
    })
    .returning()

  await markChapterComplete(db, courseId, chapterId, user.id)

  return {
    score,
    total: quizzes.length,
    results,
    attempt,
  }
})

async function markChapterComplete(
  db: Database,
  courseId: string,
  chapterId: string,
  userId: string,
) {
  const existing = await db.query.chapterProgressTable.findFirst({
    where: {
      userId,
      courseId,
      chapterId,
    },
  })

  if (existing) {
    await db
      .update(chapterProgressTable)
      .set({ completedAt: existing.completedAt ?? new Date() })
      .where(eq(chapterProgressTable.id, existing.id))
    return
  }

  await db.insert(chapterProgressTable).values({
    userId,
    courseId,
    chapterId,
    completedAt: new Date(),
  })
}
