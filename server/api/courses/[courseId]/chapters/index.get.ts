import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import { CACHED_HANDLER_NAMES } from "~~/server/constants/cache"
import db from "~~/server/db"

const CourseChaptersParamsSchema = z.object({
  courseId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { courseId } = await getValidatedRouterParams(event, CourseChaptersParamsSchema.parse)

    const session = await getUserSession(event)

    const course = await db.query.coursesTable.findFirst({
      columns: {
        isPublic: true,
        userId: true,
      },
      where: {
        id: courseId,
      },
    })

    if (!course) {
      throw createError({ statusCode: 404, statusMessage: "Course not found" })
    }

    if (!course.isPublic && session.user?.id !== course.userId) {
      throw createError({
        statusCode: 403,
        statusMessage: "You are not allowed to access this course",
      })
    }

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
    name: CACHED_HANDLER_NAMES.COURSE_CHAPTERS,
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const courseId = getRouterParam(event, "courseId")!
      return courseId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
