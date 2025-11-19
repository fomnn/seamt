import { eq } from 'drizzle-orm'
import z from 'zod'
import { coursesTable } from '~~/server/db/schema'

const DetailCourseParamsSchema = z.object({
  courseId: z.string(),
})

export default defineEventHandler(async (event) => {
  const { courseId } = await getValidatedRouterParams(event, DetailCourseParamsSchema.parse)

  const db = getDb(event)

  console.log(courseId)

  const course = await db.query.coursesTable.findFirst({
    where: eq(coursesTable.id, courseId),
    with: {
      chapters: true,
    },
  })

  if (!course) {
    throw createError({ statusCode: 404, statusMessage: 'Course not found' })
  }

  return course
})
