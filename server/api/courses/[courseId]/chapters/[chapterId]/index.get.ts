import type { EventHandlerRequest, H3Event } from "h3"

import z from "zod"
import db from "~~/server/db"

const CourseChapterParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { chapterId } = await getValidatedRouterParams(event, CourseChapterParamsSchema.parse)

    const chapter = await db.query.courseChaptersTable.findFirst({
      where: {
        id: chapterId,
      },
    })

    if (!chapter) {
      throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
    }

    return chapter
  },
  {
    name: "courseChapter",
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const chapterId = getRouterParam(event, "chapterId")!
      return chapterId
    },
    maxAge: 60 * 60 * 24 * 30, // 30 days
    swr: false,
  },
)
