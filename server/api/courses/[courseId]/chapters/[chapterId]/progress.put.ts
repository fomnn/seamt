import { chapterProgressTable } from "#server/db/schema"
import { eq } from "drizzle-orm"
import * as v from "valibot"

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

  const existing = await db.query.chapterProgressTable.findFirst({
    where: {
      userId: user.id,
      courseId,
      chapterId,
    },
  })

  if (existing) {
    await db
      .update(chapterProgressTable)
      .set({
        lastVisitedAt: new Date(),
        ...(action === "complete" ? { completedAt: existing.completedAt ?? new Date() } : {}),
        ...(action === "uncomplete" ? { completedAt: null } : {}),
      })
      .where(eq(chapterProgressTable.id, existing.id))
  } else {
    await db.insert(chapterProgressTable).values({
      userId: user.id,
      courseId,
      chapterId,
      lastVisitedAt: new Date(),
      completedAt: action === "complete" ? new Date() : null,
    })
  }

  return sendNoContent(event)
})
