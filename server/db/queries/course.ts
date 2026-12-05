import type { H3Event } from "h3"

import { CACHED_FUNCTION_NAMES } from "~~/server/constants/cache"

export const cachedCourse = cachedFunction(
  async (event: H3Event, courseId: string) => {
    const db = useDatabase(event)

    const course = await db.query.coursesTable.findFirst({
      where: {
        id: courseId,
        publishedAt: {
          isNotNull: true,
        },
      },
    })

    return course
  },
  {
    name: CACHED_FUNCTION_NAMES.COURSE,
    getKey: (_event: H3Event, courseId: string) => courseId,
    // A missing course must not stay cached for 30 days: a course can be
    // generated after a lookup that happened too early.
    validate: (entry) => Boolean(entry.value),
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
