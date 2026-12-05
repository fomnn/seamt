import * as v from "valibot"
import { cachedChapter } from "~~/server/db/queries/chapter"

const ChapterProgressParamsSchema = v.object({
  courseId: v.string(),
  chapterId: v.string(),
})

const ChapterProgressBodySchema = v.object({
  action: v.picklist(["visit", "complete", "uncomplete"]),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { courseId, chapterId } = await getValidatedRouterParams(event, (params) =>
    v.parse(ChapterProgressParamsSchema, params),
  )
  const { action } = await readValidatedBody(event, (body) =>
    v.parse(ChapterProgressBodySchema, body),
  )
  const { user } = await requireUserSession(event)

  const chapter = await cachedChapter(event, chapterId)

  if (!chapter || chapter.courseId !== courseId) {
    throw createError({ statusCode: 404, statusMessage: "Chapter not found" })
  }

  await requireVisibleCourse(event, courseId)

  await upsertChapterProgress({
    db,
    userId: user.id,
    courseId,
    chapterId,
    action,
  })

  return sendNoContent(event)
})
