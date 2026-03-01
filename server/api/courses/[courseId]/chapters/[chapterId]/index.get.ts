import { z } from "zod"
import { cachedChapter } from "~~/server/db/queries/chapter"
import { cachedCourse } from "~~/server/db/queries/course"

const CourseChapterParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

export default eventHandler(async (event) => {
  const { chapterId } = await getValidatedRouterParams(event, CourseChapterParamsSchema.parse)

  const session = await getUserSession(event)

  const chapter = await cachedChapter(event, chapterId)

  if (!chapter) {
    throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
  }

  const course = await cachedCourse(event, chapter.courseId)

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
})
