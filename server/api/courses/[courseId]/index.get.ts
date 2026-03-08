import { cachedCourse } from "~~/server/db/queries/course"

export default eventHandler(async (event) => {
  const { courseId } = getValidatedRouterParamsByNames(event, "courseId")

  const session = await getUserSession(event)
  console.debug("session", session)

  const course = await cachedCourse(event, courseId)

  if (!course) {
    throw createError({ statusCode: 404, statusMessage: "Course not found" })
  }

  console.debug({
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
