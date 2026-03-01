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
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: "Course not found",
    })
  }

  await db
    .update(coursesTable)
    .set({
      isPublic: false,
    })
    .where(eq(coursesTable.id, courseId))

  await invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE, courseId)

  setResponseStatus(event, 204)
})
