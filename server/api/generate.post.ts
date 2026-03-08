import { courseAvailabilityTable, cheatsheetAvailabilityTable } from "~~/server/db/schema"
import { GenerationBodySchema } from "~~/shared/validations/course-creation"

import type { QueueMessage } from "../types/queue"

export default eventHandler(async (event) => {
  const { topic, type, visibility } = await readValidatedBody(event, GenerationBodySchema.parse)
  const { user } = await requireUserSession(event)

  const db = useDatabase(event.context.cloudflare.env.DB)
  const queue = event.context.cloudflare.env.RESOURCE_CREATION_QUEUE

  const isPublic = visibility === "public"

  if (type === "course") {
    const courseId = crypto.randomUUID()
    await db.insert(courseAvailabilityTable).values({
      id: crypto.randomUUID(),
      courseId,
      status: "in_progress",
      topic,
      userId: user.id,
      isPublic,
    })
    await sendToQueue(queue, {
      courseId,
      topic,
      type: "generate_course",
      userId: user.id,
      visibility,
    })
  } else {
    const cheatsheetId = crypto.randomUUID()
    await db.insert(cheatsheetAvailabilityTable).values({
      id: crypto.randomUUID(),
      cheatsheetId,
      status: "in_progress",
      topic,
      userId: user.id,
      isPublic,
    })
    await sendToQueue(queue, {
      cheatsheetId,
      topic,
      type: "generate_cheatsheet",
      userId: user.id,
      visibility,
    })
  }

  console.info(`Resource creation job (${type}) sent to queue`)

  return null
})

async function sendToQueue(queue: Queue, message: QueueMessage) {
  await queue.send(message, { contentType: "json" })
}
