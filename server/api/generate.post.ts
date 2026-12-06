// oxlint-disable no-await-in-loop
import type { H3Event } from "h3"
import type { Database } from "~~/server/utils/db"

import { and, count, eq, gte } from "drizzle-orm"
import * as v from "valibot"
import {
  GENERATION_COOLDOWN_MS,
  MAX_GENERATIONS_PER_DAY,
  MAX_IN_PROGRESS_GENERATIONS_PER_USER,
} from "~~/server/constants/resource-creation"
import {
  cheatsheetAvailabilityTable,
  courseAvailabilityTable,
  courseGenerationChaptersTable,
  coursesTable,
  type InsertCheatsheetAvailability,
  type InsertCourseAvailability,
} from "~~/server/db/schema"
import { insertGeneratedCheatsheetDataToDb } from "~~/server/utils/ai/helpers/cheatsheet-creation/insert-generated-cheatsheet-data-to-db"
import { buildCourseInsert } from "~~/server/utils/ai/helpers/course-creation/build-course-insert"
import { insertGeneratedChapterDataToDb } from "~~/server/utils/ai/helpers/course-creation/insert-generated-chapter-data-to-db"
import { getGenerationErrorMessage } from "~~/server/utils/generation-error"
import { GenerationBodySchema } from "~~/shared/validations/course-creation"

import type { QueueMessage } from "../types/queue"
import type { GeneratedCourse } from "../utils/ai"
import type { GeneratedCheatsheet, GeneratedSubChapter } from "../utils/ai/types"

export default eventHandler(async (event) => {
  const body = await readValidatedBody(event, (value) => v.parse(GenerationBodySchema, value))
  const { user } = await requireUserSession(event)

  const db = useDatabase(event.context.cloudflare.env.DB)
  const queue = event.context.cloudflare.env.RESOURCE_CREATION_QUEUE

  const visibility = body.visibility
  const isPublic = visibility === "public"

  if (body.type === "course") {
    const { topic } = body
    const duplicate = await findInProgressCourseByTopic(db, user.id, topic)

    if (duplicate) {
      return { courseAvailability: duplicate, cheatsheetAvailability: null }
    }

    await assertWithinGenerationLimits(db, user.id)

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

    await sendToQueueOrFail(event, queue, db, {
      courseId,
      topic,
      type: "generate_course",
      userId: user.id,
      visibility,
    })

    console.info("Resource creation job (course) sent to queue")

    return {
      courseAvailability: insertedCourseAvailability as InsertCourseAvailability,
      cheatsheetAvailability: null,
    }
  }

  let topic: string
  let sourceCourseId: string | undefined

  if ("sourceCourseId" in body) {
    const sourceCourse = await requireVisibleCourse(event, body.sourceCourseId)

    if (sourceCourse.userId !== user.id) {
      throw createError({
        statusCode: 403,
        statusMessage: "You can only generate a cheatsheet from your own course",
      })
    }

    topic = sourceCourse.topic
    sourceCourseId = sourceCourse.id
  } else {
    topic = body.topic
  }

  const duplicate = sourceCourseId
    ? await findInProgressCheatsheetBySourceCourse(db, user.id, sourceCourseId)
    : await findInProgressCheatsheetByTopic(db, user.id, topic)

  if (duplicate) {
    return { courseAvailability: null, cheatsheetAvailability: duplicate }
  }

  await assertWithinGenerationLimits(db, user.id)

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
      sourceCourseId,
    })
    .returning()

  if (!insertedCheatsheetAvailability) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create cheatsheet availability",
    })
  }

  await sendToQueueOrFail(event, queue, db, {
    cheatsheetId,
    topic,
    type: "generate_cheatsheet",
    userId: user.id,
    visibility,
    sourceCourseId,
  })

  console.info("Resource creation job (cheatsheet) sent to queue")

  return {
    courseAvailability: null,
    cheatsheetAvailability: insertedCheatsheetAvailability as InsertCheatsheetAvailability,
  }
})

async function assertWithinGenerationLimits(db: Database, userId: string) {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

  const [courseInProgress, cheatsheetInProgress, courseDaily, cheatsheetDaily, latestCourse] =
    await Promise.all([
      db
        .select({ value: count() })
        .from(courseAvailabilityTable)
        .where(
          and(
            eq(courseAvailabilityTable.userId, userId),
            eq(courseAvailabilityTable.status, "in_progress"),
          ),
        ),
      db
        .select({ value: count() })
        .from(cheatsheetAvailabilityTable)
        .where(
          and(
            eq(cheatsheetAvailabilityTable.userId, userId),
            eq(cheatsheetAvailabilityTable.status, "in_progress"),
          ),
        ),
      db
        .select({ value: count() })
        .from(courseAvailabilityTable)
        .where(
          and(
            eq(courseAvailabilityTable.userId, userId),
            gte(courseAvailabilityTable.createdAt, oneDayAgo),
          ),
        ),
      db
        .select({ value: count() })
        .from(cheatsheetAvailabilityTable)
        .where(
          and(
            eq(cheatsheetAvailabilityTable.userId, userId),
            gte(cheatsheetAvailabilityTable.createdAt, oneDayAgo),
          ),
        ),
      db.query.courseAvailabilityTable.findFirst({
        where: { userId },
        orderBy: { createdAt: "desc" },
        columns: { createdAt: true },
      }),
    ])

  const latestCheatsheet = await db.query.cheatsheetAvailabilityTable.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    columns: { createdAt: true },
  })

  const inProgress =
    Number(courseInProgress[0]?.value ?? 0) + Number(cheatsheetInProgress[0]?.value ?? 0)

  if (inProgress >= MAX_IN_PROGRESS_GENERATIONS_PER_USER) {
    throw createError({
      statusCode: 429,
      statusMessage: "Too many generations in progress",
      message: "Wait for one of your current generations to finish before starting another.",
    })
  }

  const daily = Number(courseDaily[0]?.value ?? 0) + Number(cheatsheetDaily[0]?.value ?? 0)

  if (daily >= MAX_GENERATIONS_PER_DAY) {
    throw createError({
      statusCode: 429,
      statusMessage: "Daily generation limit reached",
      message: "You have reached today's generation limit. Try again later.",
    })
  }

  const latestSubmission = Math.max(
    latestCourse?.createdAt?.getTime() ?? 0,
    latestCheatsheet?.createdAt?.getTime() ?? 0,
  )

  if (latestSubmission > 0 && Date.now() - latestSubmission < GENERATION_COOLDOWN_MS) {
    throw createError({
      statusCode: 429,
      statusMessage: "Generation cooldown active",
      message: "Please wait a few seconds before starting another generation.",
    })
  }
}

async function findInProgressCourseByTopic(db: Database, userId: string, topic: string) {
  const rows = await db.query.courseAvailabilityTable.findMany({
    where: {
      userId,
      status: "in_progress",
    },
  })

  return rows.find((row) => normalizeTopic(row.topic) === normalizeTopic(topic)) ?? null
}

async function findInProgressCheatsheetByTopic(db: Database, userId: string, topic: string) {
  const rows = await db.query.cheatsheetAvailabilityTable.findMany({
    where: {
      userId,
      status: "in_progress",
    },
  })

  return rows.find((row) => normalizeTopic(row.topic) === normalizeTopic(topic)) ?? null
}

async function findInProgressCheatsheetBySourceCourse(
  db: Database,
  userId: string,
  sourceCourseId: string,
) {
  return await db.query.cheatsheetAvailabilityTable.findFirst({
    where: {
      userId,
      status: "in_progress",
      sourceCourseId,
    },
  })
}

function normalizeTopic(topic: string) {
  return topic.trim().toLowerCase()
}

async function sendToQueueOrFail(
  event: H3Event,
  queue: Queue,
  db: Database,
  message: QueueMessage,
) {
  try {
    await sendToQueue(event, queue, db, message)
  } catch (error) {
    const errorMessage = getGenerationErrorMessage(error)

    if (message.type === "generate_course") {
      await db
        .update(courseAvailabilityTable)
        .set({ status: "failed", errorMessage })
        .where(eq(courseAvailabilityTable.courseId, message.courseId))
    } else if (message.type === "generate_cheatsheet") {
      await db
        .update(cheatsheetAvailabilityTable)
        .set({ status: "failed", errorMessage })
        .where(eq(cheatsheetAvailabilityTable.cheatsheetId, message.cheatsheetId))
    }

    throw createError({
      statusCode: 502,
      statusMessage: "Failed to enqueue generation job",
      message: "The generation job could not be started. Please try again.",
    })
  }
}

async function sendToQueue(event: H3Event, queue: Queue, db: Database, message: QueueMessage) {
  if (import.meta.dev) {
    // The Nuxt dev server is not a Cloudflare Worker runtime: it has no queue
    // consumer, so run the consumer logic inline (or simulate it) instead of
    // enqueueing. Chapter messages are dispatched inline by processQueueMessage.
    const shouldSimulate = Number.parseInt(useRuntimeConfig().simulateGeneration, 10) === 1

    if (shouldSimulate) {
      simulateResourceCreationForDev(db, message)
    } else {
      event.waitUntil(
        processQueueMessage(message, { db }).catch((error) => {
          console.error("Inline dev generation failed", error)
        }),
      )
    }

    return
  }

  await queue.send(message, { contentType: "json" })
}

function simulateResourceCreationForDev(db: Database, message: QueueMessage) {
  console.info(`Simulated resource creation for ${message.type}`)

  setTimeout(async () => {
    try {
      switch (message.type) {
        case "generate_course": {
          const data = createDummyCourse()
          const courseDataToInsert = buildCourseInsert({
            courseId: message.courseId,
            userId: message.userId,
            course: data.course,
          })
          const generationChapters = data.chapters.map((chapter) => ({
            id: crypto.randomUUID(),
            courseId: message.courseId,
            order: chapter.order,
            title: chapter.title,
            status: "in_progress" as const,
          }))

          await db.batch([
            db.delete(coursesTable).where(eq(coursesTable.id, message.courseId)),
            db.insert(coursesTable).values({
              ...courseDataToInsert,
              isPublic: message.visibility === "public",
              publishedAt: new Date(),
            }),
            ...generationChapters.map((chapter) =>
              db.insert(courseGenerationChaptersTable).values(chapter),
            ),
          ])

          for (const [index, chapter] of data.chapters.entries()) {
            await insertGeneratedChapterDataToDb({
              chapterId: generationChapters[index]!.id,
              courseId: message.courseId,
              chapter,
              db,
            })
          }

          await db
            .update(courseAvailabilityTable)
            .set({ status: "generated", errorMessage: null })
            .where(eq(courseAvailabilityTable.courseId, message.courseId))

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
    } catch (error) {
      console.error("Simulated resource creation failed", error)
    }
  }, 10_000)
}

function createDummyCourse(): GeneratedCourse {
  const uuid = crypto.randomUUID()

  return {
    course: {
      topic: `Dummy Topic ${uuid}`,
      description: "Dummy Description",
    },
    chapters: Array.from({ length: 3 }, (_, i) => ({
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
    })),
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
