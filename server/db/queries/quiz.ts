import type { H3Event } from "h3"

export const cachedQuizzesByChapterId = cachedFunction(
  async (event: H3Event, chapterId: string) => {
    const db = useDatabase(event)

    const quizzes = await db.query.courseQuizzesTable.findMany({
      where: {
        chapterId,
      },
    })

    return quizzes
  },
  {
    name: "quizzes-by-chapter-id",
    getKey: (_event: H3Event, chapterId: string) => chapterId,
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
