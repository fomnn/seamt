import { coursesTable, type InsertCourse } from "#server/db/schema"
import { UpdateCourseSchema } from "#shared/validations/course"
import { eq } from "drizzle-orm"
import * as v from "valibot"
import { CACHED_FUNCTION_NAMES } from "~~/server/constants/cache"

export default defineEventHandler(async (event) => {
  const db = useDatabase(event)
  const { courseId } = getValidatedRouterParamsByNames(event, "courseId")
  const { topic, description, isPublic } = await readValidatedBody(event, (body) =>
    v.parse(UpdateCourseSchema, body),
  )

  const session = await requireUserSession(event)
  const userId = session.user.id

  const course = await db.query.coursesTable.findFirst({
    where: {
      id: courseId,
      archivedAt: {
        isNull: true,
      },
    },
  })

  if (!course) {
    throw createError({
      statusCode: 404,
      statusMessage: "Course not found",
    })
  }

  if (course.userId !== userId) {
    throw createError({
      statusCode: 403,
      statusMessage: "Forbidden",
    })
  }

  const data: InsertCourse = {
    description,
    topic,
    isPublic,
    userId,
  }

  const [updatedCourse] = await db
    .update(coursesTable)
    .set(data)
    .where(eq(coursesTable.id, courseId))
    .returning()

  await invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE, courseId)

  return updatedCourse
})
