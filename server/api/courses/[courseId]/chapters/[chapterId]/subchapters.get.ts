import * as v from "valibot"
import { cachedChapter } from "~~/server/db/queries/chapter"
import { cachedSubChaptersByChapterId } from "~~/server/db/queries/sub-chapter"

const CourseChapterSubChaptersParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const { courseId, chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChapterSubChaptersParamsSchema, params),
  )

  const chapter = await cachedChapter(event, chapterId)

  if (!chapter || chapter.courseId !== courseId) {
    throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
  }

  await requireVisibleCourse(event, courseId)

  const subChapters = await cachedSubChaptersByChapterId(event, chapterId)

  return subChapters ?? []
})
