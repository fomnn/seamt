import * as v from "valibot"
import { cachedSubChaptersByChapterId } from "~~/server/db/queries/sub-chapter"

const CourseChapterSubChaptersParamsSchema = v.object({
  chapterId: v.string(),
})

export default eventHandler(async (event) => {
  const { chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(CourseChapterSubChaptersParamsSchema, params),
  )

  const subChapters = await cachedSubChaptersByChapterId(event, chapterId)

  return subChapters
})
