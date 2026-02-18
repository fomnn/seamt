import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import db from "~~/server/db"

const CourseChaptersParamsSchema = z.object({
  courseId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { courseId } = await getValidatedRouterParams(event, CourseChaptersParamsSchema.parse)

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
    name: "courseChapters",
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const courseId = getRouterParam(event, "courseId")!
      return courseId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
