import type { QueueMessage } from "../types/queue"
import type { Database } from "./db"

import {
  processCheatsheetCreation,
  processCheatsheetSectionCreation,
  processCourseChapterCreation,
  processCourseCreation,
} from "./ai"

export async function processQueueMessage(
  message: QueueMessage,
  { db, queue }: { db: Database; queue?: Queue },
) {
  const dispatch = async (nextMessage: QueueMessage) => {
    if (queue) {
      await queue.send(nextMessage, { contentType: "json" })
      return
    }

    // Dev has no queue consumer: run the next step inline so the chain still
    // completes while the dev server is alive.
    await processQueueMessage(nextMessage, { db })
  }

  switch (message.type) {
    case "generate_course":
      await processCourseCreation({ ...message, db, dispatch })
      break
    case "generate_course_chapter":
      await processCourseChapterCreation({ ...message, db, dispatch })
      break
    case "generate_cheatsheet":
      await processCheatsheetCreation({ ...message, db, dispatch })
      break
    case "generate_cheatsheet_section":
      await processCheatsheetSectionCreation({ ...message, db, dispatch })
      break
    default:
      console.warn("Unknown queue message", message)
  }
}
