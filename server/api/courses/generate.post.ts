import { randomUUID } from 'node:crypto'
import { coursesTable } from '~~/server/db/schema'
import { CreateCourseBodySchema } from '~~/shared/validations/course-creation'

export default defineEventHandler(async (event) => {
  const db = getDb(event)
  const { topic } = await readValidatedBody(event, CreateCourseBodySchema.parse)
  const { user } = await requireUserSession(event)

  const courseId = randomUUID()

  await addTopicToGenerateCourseQueue(topic, courseId, user.id)

  await db.insert(coursesTable)

  return {
    courseId,
  }
})
