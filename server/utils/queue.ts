import type { QueueMessage } from "../types/queue"
import type { Database } from "./db"

import { processCheatsheetCreation, processCourseCreation } from "./ai"

export async function processQueueMessage(message: QueueMessage, { db }: { db: Database }) {
  if (message.type === "generate_course") {
    const { courseId, topic, userId, visibility } = message
    await processCourseCreation({ topic, courseId, userId, visibility, db })
  } else {
    const { cheatsheetId, topic, userId, visibility } = message
    await processCheatsheetCreation({ topic, cheatsheetId, userId, visibility, db })
  }
}
