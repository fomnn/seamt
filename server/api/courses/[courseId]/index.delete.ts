import { eq } from "drizzle-orm"
import { CACHED_FUNCTION_NAMES } from "~~/server/constants/cache"
import { coursesTable } from "~~/server/db/schema"

export default defineEventHandler(async (event) => {
  const { courseId } = getValidatedRouterParamsByNames(event, "courseId")
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { user } = await requireUserSession(event)

  const course = await db.query.coursesTable.findFirst({
    where: {
      id: courseId,
      userId: user.id,
    },
  })

  if (!course) {
    setResponseStatus(event, 204)
    return null
  }

  await db.delete(coursesTable).where(eq(coursesTable.id, courseId))

  await invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE, courseId)

  setResponseStatus(event, 204)
})
