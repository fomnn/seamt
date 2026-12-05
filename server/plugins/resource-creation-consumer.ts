// oxlint-disable no-await-in-loop
import { QueueMessage } from "../types/queue"

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("cloudflare:queue", async ({ batch, env }) => {
    console.info("Processing queue messages")
    const d1 = (env as any).DB as D1Database
    const db = useDatabase(d1)

    for (const message of batch.messages) {
      try {
        await processQueueMessage(message.body as unknown as QueueMessage, { db })
        message.ack()
      } catch (error) {
        console.error(`Queue message ${message.id} failed, retrying`, error)
        message.retry()
      }
    }
  })
})
