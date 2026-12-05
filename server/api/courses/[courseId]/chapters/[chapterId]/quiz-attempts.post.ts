import { quizAttemptsTable } from "#server/db/schema"
import * as v from "valibot"
import { cachedChapter } from "~~/server/db/queries/chapter"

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

  const chapter = await cachedChapter(event, chapterId)

  if (!chapter || chapter.courseId !== courseId) {
    throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
  }

  await requireVisibleCourse(event, courseId)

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

  const answersByQuizId = new Map(answers.map(({ quizId, answer }) => [quizId, answer]))

  const results = quizzes.map((quiz) => ({
    quizId: quiz.id,
    correct: answersByQuizId.get(quiz.id) === quiz.answer,
    correctAnswer: quiz.answer,
    explanation: quiz.explanation,
  }))

  const score = results.filter((result) => result.correct).length
  const submittedAnswers = quizzes
    .filter((quiz) => answersByQuizId.has(quiz.id))
    .map((quiz) => ({
      quizId: quiz.id,
      answer: answersByQuizId.get(quiz.id) ?? "",
    }))

  const [attempt] = await db
    .insert(quizAttemptsTable)
    .values({
      userId: user.id,
      courseId,
      chapterId,
      score,
      total: quizzes.length,
      answers: submittedAnswers,
    })
    .returning()

  await upsertChapterProgress({
    db,
    userId: user.id,
    courseId,
    chapterId,
    action: "complete",
  })

  return {
    score,
    total: quizzes.length,
    results,
    attempt,
  }
})
