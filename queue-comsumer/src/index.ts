import type { QueueMessage } from '../../server/types/queue'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from '../../server/db/schema'
import { generateCourse } from './utils/course-generation'

globalThis.AI_SDK_LOG_WARNINGS = false

export function getDb(d1: D1Database) {
  return drizzle(d1, { schema })
}

export default {
  async fetch(req, _env) {
    const url = new URL(req.url)

    if (url.pathname === '/health') {
      return new Response('ok')
    }

    return new Response(JSON.stringify({
      health: 'ok',
    }), {
      headers: {
        'Content-Type': 'application/json',
      },
    })
  },

  async queue(batch, env): Promise<void> {
    // oxlint-disable-next-line no-unused-vars
    // eslint-disable-next-line unused-imports/no-unused-vars
    const db = getDb(env.DB)
    for (const message of batch.messages) {
      const messageBody = message.body as unknown as QueueMessage | Error

      console.log('Received message', messageBody)

      if (messageBody instanceof Error) {
        console.error(messageBody)

        break
      }

      if (messageBody.type === 'generate_course') {
        const { topic } = messageBody

        const data = await generateCourse(topic, env.DEEPSEEK_API_KEY)

        console.log({ data })
      }
    }
  },
} satisfies ExportedHandler<Env, Error>
