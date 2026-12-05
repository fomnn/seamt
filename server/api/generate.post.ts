import type { H3Event } from "h3"

import * as v from "valibot"
import {
  courseAvailabilityTable,
  cheatsheetAvailabilityTable,
  type InsertCheatsheetAvailability,
  type InsertCourseAvailability,
} from "~~/server/db/schema"
import { GenerationBodySchema } from "~~/shared/validations/course-creation"

import type { QueueMessage } from "../types/queue"
import type { GeneratedCourse } from "../utils/ai"
import type { GeneratedCheatsheet, GeneratedSubChapter } from "../utils/ai/types"

export default eventHandler(async (event) => {
  const { topic, type, visibility } = await readValidatedBody(event, (body) =>
    v.parse(GenerationBodySchema, body),
  )
  const { user } = await requireUserSession(event)

  const db = useDatabase(event.context.cloudflare.env.DB)
  const queue = event.context.cloudflare.env.RESOURCE_CREATION_QUEUE

  const isPublic = visibility === "public"

  let courseAvailability: InsertCourseAvailability | null = null
  let cheatsheetAvailability: InsertCheatsheetAvailability | null = null

  if (type === "course") {
    const courseId = crypto.randomUUID()
    const [insertedCourseAvailability] = await db
      .insert(courseAvailabilityTable)
      .values({
        id: crypto.randomUUID(),
        courseId,
        status: "in_progress",
        topic,
        userId: user.id,
        isPublic,
      })
      .returning()

    if (!insertedCourseAvailability) {
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to create course availability",
      })
    }

    courseAvailability = insertedCourseAvailability

    await sendToQueue(event, queue, db, {
      courseId,
      topic,
      type: "generate_course",
      userId: user.id,
      visibility,
    })
  } else {
    const cheatsheetId = crypto.randomUUID()
    const [insertedCheatsheetAvailability] = await db
      .insert(cheatsheetAvailabilityTable)
      .values({
        id: crypto.randomUUID(),
        cheatsheetId,
        status: "in_progress",
        topic,
        userId: user.id,
        isPublic,
      })
      .returning()

    if (!insertedCheatsheetAvailability) {
      throw createError({
        statusCode: 500,
        statusMessage: "Failed to create cheatsheet availability",
      })
    }

    cheatsheetAvailability = insertedCheatsheetAvailability

    await sendToQueue(event, queue, db, {
      cheatsheetId,
      topic,
      type: "generate_cheatsheet",
      userId: user.id,
      visibility,
    })
  }

  console.info(`Resource creation job (${type}) sent to queue`)

  return { courseAvailability, cheatsheetAvailability }
})

async function sendToQueue(event: H3Event, queue: Queue, db: Database, message: QueueMessage) {
  if (import.meta.dev) {
    // The Nuxt dev server is not a Cloudflare Worker runtime: it has no queue
    // consumer, so run the consumer logic inline (or simulate it) instead of
    // enqueueing.
    const shouldSimulate = Number.parseInt(useRuntimeConfig().simulateGeneration, 10) === 1

    if (shouldSimulate) {
      simulateResourceCreationForDev(db, message)
    } else {
      event.waitUntil(processQueueMessage(message, { db }))
    }

    return
  }

  await queue.send(message, { contentType: "json" })
}

function simulateResourceCreationForDev(db: Database, message: QueueMessage) {
  console.info(`Simulated resource creation for topic: ${message.topic}`)

  setTimeout(async () => {
    switch (message.type) {
      case "generate_course": {
        await insertGeneratedCourseDataToDb({
          courseId: message.courseId,
          userId: message.userId,
          data: createDummyCourse(),
          db,
          visibility: message.visibility,
        })

        console.log("Dummy course inserted")
        break
      }
      case "generate_cheatsheet": {
        await insertGeneratedCheatsheetDataToDb({
          cheatsheetId: message.cheatsheetId,
          userId: message.userId,
          data: createDummyCheatsheet(),
          db,
          visibility: message.visibility,
        })

        console.log("Dummy cheatsheet inserted")
        break
      }
    }
  }, 10_000)
}

function createDummyCourse(): GeneratedCourse {
  const uuid = crypto.randomUUID()

  const chapters: GeneratedChapter[] = Array.from({ length: 3 }, (_, i) => ({
    order: i + 1,
    description: `Dummy description for chapter ${i + 1}`,
    title: `Dummy title for chapter ${i + 1}`,
    subChapters: Array.from(
      { length: 2 },
      (__, j) =>
        <GeneratedSubChapter>{
          title: `Dummy title for subchapter ${j + 1}`,
          content: `Dummy content for subchapter ${j + 1}`,
        },
    ),
    quizzes: [
      {
        question: "Dummy question",
        options: ["Dummy option 1", "Dummy option 2", "Dummy option 3", "Dummy option 4"],
        answer: "Dummy option 1",
        explanation: "Dummy explanation",
      },
    ],
  }))

  return {
    course: {
      topic: `Dummy Topic ${uuid}`,
      description: "Dummy Description",
    },
    chapters,
  }
}

function createDummyCheatsheet(): GeneratedCheatsheet {
  const uuid = crypto.randomUUID()

  return {
    cheatsheet: {
      title: `Dummy Cheatsheet ${uuid}`,
      description: "Dummy Description",
    },
    sections: Array.from({ length: 2 }, (_, i) => ({
      order: i + 1,
      title: `Dummy section ${i + 1}`,
      description: `Dummy section description ${i + 1}`,
      entries: Array.from({ length: 3 }, (__, j) => ({
        order: j + 1,
        title: `Dummy entry ${j + 1}`,
        content: `Dummy content for entry ${j + 1}`,
      })),
    })),
  }
}
