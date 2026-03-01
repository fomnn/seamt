import { z } from "zod"
import { cachedSubChaptersByChapterId } from "~~/server/db/queries/sub-chapter"

const CourseChapterSubChaptersParamsSchema = z.object({
  chapterId: z.string(),
})

export default eventHandler(async (event) => {
  const { chapterId } = await getValidatedRouterParams(
    event,
    CourseChapterSubChaptersParamsSchema.parse,
  )

  const subChapters = await cachedSubChaptersByChapterId(event, chapterId)

  return subChapters
})
