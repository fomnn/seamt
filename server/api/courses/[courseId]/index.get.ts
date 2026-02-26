import type { EventHandlerRequest, H3Event } from "h3"

import { CACHED_HANDLER_NAMES } from "#server/constants/cache"
import db from "#server/db"

export default defineCachedEventHandler(
  async (event) => {
    const { courseId } = getValidatedRouterParamsByNames(event, "courseId")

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
    name: CACHED_HANDLER_NAMES.COURSE,
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const courseId = getRouterParam(event, "courseId")!
      return courseId
    },

    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
