import * as v from "valibot"
import { cachedChaptersByCourseId } from "~~/server/db/queries/chapter"
import { cachedCourse } from "~~/server/db/queries/course"

const CourseChaptersParamsSchema = v.object({
  courseId: v.string(),
})

export default eventHandler(async (event) => {
  const { courseId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChaptersParamsSchema, params),
  )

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
