import * as v from "valibot"

const CourseProgressParamsSchema = v.object({
  courseId: v.string(),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { courseId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseProgressParamsSchema, params),
  )
  const { user } = await getUserSession(event)

  await requireVisibleCourse(event, courseId)

  if (!user) {
    return null
  }

  const chapters = await db.query.courseChaptersTable.findMany({
    where: {
      courseId,
    },
    orderBy: {
      order: "asc",
    },
    columns: {
      id: true,
    },
  })

  const chapterIds = chapters.map((chapter) => chapter.id)

  const progressRows = chapterIds.length
    ? await db.query.chapterProgressTable.findMany({
        where: {
          userId: user.id,
          courseId,
        },
      })
    : []

  const progressByChapterId = new Map(progressRows.map((row) => [row.chapterId, row]))

  const completedCount = progressRows.filter((row) => row.completedAt).length

  const progress = chapterIds.map((chapterId) => {
    const row = progressByChapterId.get(chapterId)

    return {
      chapterId,
      completed: !!row?.completedAt,
      completedAt: row?.completedAt ?? null,
      lastVisitedAt: row?.lastVisitedAt ?? null,
    }
  })

  let lastVisitedChapterId: string | null = null
  let lastVisitedAt: Date | null = null

  for (const row of progressRows) {
    if (row.lastVisitedAt && (!lastVisitedAt || row.lastVisitedAt > lastVisitedAt)) {
      lastVisitedAt = row.lastVisitedAt
      lastVisitedChapterId = row.chapterId
    }
  }

  return {
    chapters: progress,
    lastVisitedChapterId,
    completedCount,
    totalChapters: chapterIds.length,
    percent: chapterIds.length ? Math.round((completedCount / chapterIds.length) * 100) : 0,
  }
})
