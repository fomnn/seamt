import type { H3Event } from "h3"

import { cachedCourse } from "../db/queries/course"

/**
 * Resolve a course that is visible to the current session. Unpublished courses
 * are treated as missing so partially generated content never leaks.
 */
export async function requireVisibleCourse(event: H3Event, courseId: string) {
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

  return course
}
