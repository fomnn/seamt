import type { EventHandlerRequest, H3Event } from "h3"

import { z } from "zod"
import { CACHED_HANDLER_NAMES } from "~~/server/constants/cache"
import db from "~~/server/db"

const CourseChapterParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const { chapterId } = await getValidatedRouterParams(event, CourseChapterParamsSchema.parse)

    const session = await getUserSession(event)

    const chapter = await db.query.courseChaptersTable.findFirst({
      where: {
        id: chapterId,
      },
    })

    if (!chapter) {
      throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
    }

    const course = await db.query.coursesTable.findFirst({
      where: {
        id: chapter.courseId,
      },
    })

    if (!course) {
      throw createError({
        statusCode: 404,
        statusMessage: "Course not found",
      })
    }

    if (!course.isPublic && session?.user?.id !== course.userId) {
      throw createError({
        statusCode: 403,
        statusMessage: "You are not authorized to access this course",
      })
    }

    return chapter
  },
  {
    name: CACHED_HANDLER_NAMES.COURSE_CHAPTER,
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const chapterId = getRouterParam(event, "chapterId")!
      return chapterId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
