// oxlint-disable no-await-in-loop
import { QueueMessage } from "../types/queue"

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("cloudflare:queue", async ({ batch, env }) => {
    console.info("Processing queue messages")
    const d1 = (env as any).DB as D1Database
    const db = useDatabase(d1)

    for (const message of batch.messages) {
      const messageBody = message.body as unknown as QueueMessage | Error

      if (messageBody instanceof Error) {
        console.error(messageBody)
        break
      }

      if (messageBody.type === "generate_course") {
        const { courseId, topic, userId, visibility } = messageBody

        await processCourseCreation({
          topic,
          courseId,
          userId,
          visibility,
          db,
        })
      } else if (messageBody.type === "generate_cheatsheet") {
        const { cheatsheetId, topic, userId, visibility } = messageBody

        await processCheatsheetCreation({
          topic,
          cheatsheetId,
          userId,
          visibility,
          db,
        })
      }
    }
  })
})
