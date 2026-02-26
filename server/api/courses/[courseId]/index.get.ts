import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import { CACHE_NAMES } from "~~/server/constants/cache"
import db from "~~/server/db"

const DetailCourseParamsSchema = z.object({
  courseId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { courseId } = await getValidatedRouterParams(event, DetailCourseParamsSchema.parse)

    const session = await getUserSession(event)

    const course = await db.query.coursesTable.findFirst({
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

    return course
  },
  {
    name: CACHE_NAMES.COURSE,
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const courseId = getRouterParam(event, "courseId")!
      return courseId
    },

    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
