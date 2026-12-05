// oxlint-disable no-await-in-loop
import { MAX_QUEUE_MESSAGE_ATTEMPTS } from "../constants/resource-creation"
import { QueueMessage } from "../types/queue"
import { markQueueMessageFailed } from "../utils/generation-status"

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("cloudflare:queue", async ({ batch, env }) => {
    console.info("Processing queue messages")
    const d1 = (env as any).DB as D1Database
    const queue = (env as any).RESOURCE_CREATION_QUEUE as Queue
    const db = useDatabase(d1)

    for (const message of batch.messages) {
      const body = message.body as unknown as QueueMessage

      try {
        await processQueueMessage(body, { db, queue })
        message.ack()
      } catch (error) {
        console.error(`Queue message ${message.id} failed (attempt ${message.attempts})`, error)

        if (message.attempts >= MAX_QUEUE_MESSAGE_ATTEMPTS) {
          try {
            await markQueueMessageFailed(body, db, error)
          } catch (markError) {
            console.error("Failed to mark queue message as failed", markError)
          }

          message.ack()
        } else {
          message.retry()
        }
      }
    }
  })
})
