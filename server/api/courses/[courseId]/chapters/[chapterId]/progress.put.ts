import { chapterProgressTable } from "#server/db/schema"
import { eq } from "drizzle-orm"
import { z } from "zod"

const ChapterProgressParamsSchema = z.object({
  courseId: z.string(),
  chapterId: z.string(),
})

const ChapterProgressBodySchema = z.object({
  action: z.enum(["visit", "complete", "uncomplete"]),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event)
  const { courseId, chapterId } = await getValidatedRouterParams(
    event,
    ChapterProgressParamsSchema.parse,
  )
  const { action } = await readValidatedBody(event, ChapterProgressBodySchema.parse)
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
