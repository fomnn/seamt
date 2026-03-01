import { courseAvailabilityTable } from "~~/server/db/schema"
import { GenerationBodySchema } from "~~/shared/validations/course-creation"

import { QueueMessage } from "../types/queue"

export default eventHandler(async (event) => {
  const { topic } = await readValidatedBody(event, GenerationBodySchema.parse)
  const { user } = await requireUserSession(event)

  const db = useDatabase(event.context.cloudflare.env.DB)
  const queue = event.context.cloudflare.env.RESOURCE_CREATION_QUEUE

  const courseId = crypto.randomUUID()
  await db.insert(courseAvailabilityTable).values({
    id: crypto.randomUUID(),
    courseId,
    status: "in_progress",
    topic,
    userId: user.id,
  })
  await sendToQueue(queue, {
    courseId,
    topic,
    type: "generate_course",
    userId: user.id,
  })
  logger.info("Resource creation job sent to queue")
  // if (type === "course") {
  // } else if (type === "cheatsheet") {
  //   const cheatsheetId = crypto.randomUUID()
  //   await db.insert(cheatsheetAvailabilityTable).values({
  //     id: crypto.randomUUID(),
  //     cheatsheetId,
  //     status: "in_progress",
  //     topic,
  //     userId: user.id,
  //   })
  //   await queue.send({ type, topic, userId: user.id, resourceId: cheatsheetId })
  // } else {
  //   return
  // }

  return null
})

async function sendToQueue(queue: Queue, message: QueueMessage) {
  await queue.send(message, { contentType: "json" })
}
