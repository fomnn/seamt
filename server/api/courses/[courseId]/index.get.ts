import { z } from "zod"
import { cachedCourse } from "~~/server/db/queries/course"

const DetailCourseParamsSchema = z.object({
  courseId: z.string(),
})

export default eventHandler(async (event) => {
  const { courseId } = await getValidatedRouterParams(event, DetailCourseParamsSchema.parse)

  const session = await getUserSession(event)
  logger.debug("session", session)

  const course = await cachedCourse(event, courseId)

  if (!course) {
    throw createError({ statusCode: 404, statusMessage: "Course not found" })
  }

  logger.debug({
    sessionUserId: session.user?.id,
    courseUserId: course.userId,
    courseId,
  })

  if (!course.isPublic && session.user?.id !== course.userId) {
    throw createError({
      statusCode: 403,
      statusMessage: "You are not allowed to access this course",
    })
  }

  return course
})
