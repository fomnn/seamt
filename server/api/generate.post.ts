import { cheatsheetAvailabilityTable, courseAvailabilityTable } from "~~/server/db/schema"
import { GenerationBodySchema } from "~~/shared/validations/course-creation"

export default eventHandler(async (event) => {
  const { topic, type } = await readValidatedBody(event, GenerationBodySchema.parse)
  const { user } = await requireUserSession(event)

  const db = useDatabase(event.context.cloudflare.env.DB)
  const queue = event.context.cloudflare.env.QUEUE_RESOURCE_CREATION

  if (type === "course") {
    const courseId = crypto.randomUUID()
    await db.insert(courseAvailabilityTable).values({
      id: crypto.randomUUID(),
      courseId,
      status: "in_progress",
      topic,
      userId: user.id,
    })
    event.context.cloudflare.context.waitUntil(
      processCourseCreation({ topic, courseId, userId: user.id, db }),
    )
    logger.info("Resource creation job sent to queue")
  } else if (type === "cheatsheet") {
    const cheatsheetId = crypto.randomUUID()
    await db.insert(cheatsheetAvailabilityTable).values({
      id: crypto.randomUUID(),
      cheatsheetId,
      status: "in_progress",
      topic,
      userId: user.id,
    })
    await queue.send({ type, topic, userId: user.id, resourceId: cheatsheetId })
  } else {
    return
  }

  return null
})
