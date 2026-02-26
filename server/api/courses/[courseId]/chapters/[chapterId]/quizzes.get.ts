import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import { CACHED_HANDLER_NAMES } from "~~/server/constants/cache"
import db from "~~/server/db"

const CourseChapterQuizzesParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { chapterId } = await getValidatedRouterParams(
      event,
      CourseChapterQuizzesParamsSchema.parse,
    )

    const quizzes = await db.query.courseQuizzesTable.findMany({
      where: {
        chapterId,
      },
    })

    return quizzes
  },
  {
    name: CACHED_HANDLER_NAMES.COURSE_CHAPTER_QUIZZES,
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const chapterId = getRouterParam(event, "chapterId")!
      return chapterId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
