import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import { CACHED_HANDLER_NAMES } from "~~/server/constants/cache"
import db from "~~/server/db"

const CourseChapterSubChaptersParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { chapterId } = await getValidatedRouterParams(
      event,
      CourseChapterSubChaptersParamsSchema.parse,
    )

    const subChapters = await db.query.courseSubChaptersTable.findMany({
      where: {
        chapterId,
      },
    })

    return subChapters
  },
  {
    name: CACHED_HANDLER_NAMES.COURSE_CHAPTER_SUBCHAPTERS,
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const chapterId = getRouterParam(event, "chapterId")!
      return chapterId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
