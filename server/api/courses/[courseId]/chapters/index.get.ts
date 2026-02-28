import { z } from "zod"
import { cachedChaptersByCourseId } from "~~/server/db/queries/chapter"
import { cachedCourse } from "~~/server/db/queries/course"

const CourseChaptersParamsSchema = z.object({
  courseId: z.string(),
})

export default eventHandler(async (event) => {
  const { courseId } = await getValidatedRouterParams(event, CourseChaptersParamsSchema.parse)

  const session = await getUserSession(event)

  const course = await cachedCourse(event, courseId)

  if (!course) {
    throw createError({ statusCode: 404, statusMessage: "Course not found" })
  }

  if (!course.isPublic && session.user?.id !== course.userId) {
    throw createError({
      statusCode: 403,
      statusMessage: "You are not allowed to access this course",
    })
  }

  const chapters = await cachedChaptersByCourseId(event, courseId)

  return chapters
})
