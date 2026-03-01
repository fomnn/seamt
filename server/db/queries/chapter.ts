import type { H3Event } from "h3"

import { CACHED_FUNCTION_NAMES } from "~~/server/constants/cache"

export const cachedChaptersByCourseId = cachedFunction(
  async (event: H3Event, courseId: string) => {
    const db = useDatabase(event)

    const chapters = await db.query.courseChaptersTable.findMany({
      where: {
        courseId,
      },
      orderBy: {
        order: "asc",
      },
    })

    return chapters
  },
  {
    name: CACHED_FUNCTION_NAMES.COURSE_CHAPTERS,
    getKey: (_event: H3Event, courseId: string) => courseId,
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)

export const cachedChapter = cachedFunction(
  async (event: H3Event, chapterId: string) => {
    const db = useDatabase(event)

    const chapter = await db.query.courseChaptersTable.findFirst({
      where: {
        id: chapterId,
      },
    })

    return chapter
  },
  {
    name: CACHED_FUNCTION_NAMES.COURSE_CHAPTER,
    getKey: (_event: H3Event, chapterId: string) => chapterId,
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
