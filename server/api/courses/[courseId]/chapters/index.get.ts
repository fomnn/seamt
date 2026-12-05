import * as v from "valibot"
import { cachedChaptersByCourseId } from "~~/server/db/queries/chapter"

const CourseChaptersParamsSchema = v.object({
  courseId: v.string(),
})

export default eventHandler(async (event) => {
  const { courseId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChaptersParamsSchema, params),
  )

  await requireVisibleCourse(event, courseId)

  const chapters = await cachedChaptersByCourseId(event, courseId)

  return chapters
})
