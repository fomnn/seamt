import {
  courseAvailabilityTable,
  cheatsheetAvailabilityTable,
  type InsertCheatsheetAvailability,
  type InsertCourseAvailability,
} from "~~/server/db/schema"
import { GenerationBodySchema } from "~~/shared/validations/course-creation"

import type { QueueMessage } from "../types/queue"
import type { GeneratedCourse } from "../utils/ai"
import type { GeneratedSubChapter } from "../utils/ai/types"

export default eventHandler(async (event) => {
  const { topic, type, visibility } = await readValidatedBody(event, GenerationBodySchema.parse)
  const { user } = await requireUserSession(event)

  const db = useDatabase(event.context.cloudflare.env.DB)
  const queue = event.context.cloudflare.env.RESOURCE_CREATION_QUEUE

  const isPublic = visibility === "public"

  let courseAvailability: InsertCourseAvailability | null = null
  let cheatsheetAvailability: InsertCheatsheetAvailability | null = null

  if (import.meta.dev) {
    const courseAvailability2 = await simulateResourceCreationForDev(db, topic, user.id, isPublic)
    return { courseAvailability: courseAvailability2, cheatsheetAvailability }
  }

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

    await sendToQueue(queue, {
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

    await sendToQueue(queue, {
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

async function sendToQueue(queue: Queue, message: QueueMessage) {
  await queue.send(message, { contentType: "json" })
}

async function simulateResourceCreationForDev(
  db: Database,
  topic: string,
  userId: string,
  isPublic: boolean,
) {
  const courseId = crypto.randomUUID()
  const [insertedCourseAvailability] = await db
    .insert(courseAvailabilityTable)
    .values({
      id: crypto.randomUUID(),
      courseId,
      status: "in_progress",
      topic,
      userId,
      isPublic,
    })
    .returning()

  console.info(`Simulated resource creation for topic: ${topic}, course ID: ${courseId}`)

  const dummyCourse = createDummyCourse()

  setTimeout(async () => {
    await insertGeneratedCourseDataToDb({
      courseId,
      userId,
      data: dummyCourse,
      db,
      visibility: isPublic ? "public" : "private",
    })

    console.log("Dummy course inserted")
  }, 10_000)

  return insertedCourseAvailability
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
