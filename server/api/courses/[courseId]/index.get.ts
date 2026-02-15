import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import db from "~~/server/db"

const DetailCourseParamsSchema = z.object({
  courseId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { courseId } = await getValidatedRouterParams(event, DetailCourseParamsSchema.parse)

    const course = await db.query.coursesTable.findFirst({
      where: {
        id: courseId,
      },
    })

    if (!course) {
      throw createError({ statusCode: 404, statusMessage: "Course not found" })
    }

    return course
  },
  {
    name: "course",
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const courseId = getRouterParam(event, "courseId")!
      return courseId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
