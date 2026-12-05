import * as v from "valibot"
import { cachedChapter } from "~~/server/db/queries/chapter"
import { cachedCourse } from "~~/server/db/queries/course"

const CourseChapterParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const { chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChapterParamsSchema, params),
  )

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
