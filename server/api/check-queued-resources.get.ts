import { inArray } from "drizzle-orm"
import * as v from "valibot"
import { STALE_GENERATION_TIMEOUT_MS } from "~~/server/constants/resource-creation"
import { cheatsheetAvailabilityTable, courseAvailabilityTable } from "~~/server/db/schema"

const querySchema = v.object({
  courseIds: v.optional(v.union([v.string(), v.array(v.string())])),
  cheatsheetIds: v.optional(v.union([v.string(), v.array(v.string())])),
})

function toStringArray(value: string | string[] | undefined) {
  if (!value) {
    return []
  }

  return Array.isArray(value) ? value : [value].filter(Boolean)
}

export default defineEventHandler(async (event) => {
  const db = useDatabase(event)

  const session = await requireUserSession(event)

  const { courseIds, cheatsheetIds } = await getValidatedQuery(event, (query) =>
    v.parse(querySchema, query),
  )

  const courseIdsArray = toStringArray(courseIds)
  const cheatsheetIdsArray = toStringArray(cheatsheetIds)

  if (courseIdsArray.length === 0 && cheatsheetIdsArray.length === 0) {
    return []
  }

  const [coursesAvailability, cheatsheetsAvailability] = await Promise.all([
    courseIdsArray.length > 0
      ? db.query.courseAvailabilityTable.findMany({
          where: {
            status: {
              in: ["in_progress", "failed"],
            },
            userId: session.user.id,
            courseId: {
              in: courseIdsArray,
            },
          },
          columns: {
            id: true,
            courseId: true,
            topic: true,
            status: true,
            errorMessage: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : Promise.resolve([]),
    cheatsheetIdsArray.length > 0
      ? db.query.cheatsheetAvailabilityTable.findMany({
          where: {
            status: {
              in: ["in_progress", "failed"],
            },
            userId: session.user.id,
            cheatsheetId: {
              in: cheatsheetIdsArray,
            },
          },
          columns: {
            id: true,
            cheatsheetId: true,
            topic: true,
            status: true,
            errorMessage: true,
            createdAt: true,
            updatedAt: true,
          },
        })
      : Promise.resolve([]),
  ])

  // A Worker can be killed before it marks a job as failed. Treat jobs that have
  // been in progress far longer than the queue time limit as failed, and persist
  // that only when there is actually something stale (the client polls often).
  // Cheatsheets report progress per section, so they use updatedAt.
  const staleBefore = Date.now() - STALE_GENERATION_TIMEOUT_MS
  const staleCourses = coursesAvailability.filter(
    (resource) =>
      resource.status === "in_progress" &&
      resource.createdAt !== null &&
      resource.createdAt.getTime() < staleBefore,
  )
  const staleCheatsheets = cheatsheetsAvailability.filter((resource) => {
    if (resource.status !== "in_progress") {
      return false
    }

    const lastProgress = resource.updatedAt ?? resource.createdAt

    return lastProgress !== null && lastProgress.getTime() < staleBefore
  })

  if (staleCourses.length > 0) {
    await db
      .update(courseAvailabilityTable)
      .set({ status: "failed", errorMessage: "Generation timed out" })
      .where(
        inArray(
          courseAvailabilityTable.id,
          staleCourses.map((resource) => resource.id),
        ),
      )
  }

  if (staleCheatsheets.length > 0) {
    await db
      .update(cheatsheetAvailabilityTable)
      .set({ status: "failed", errorMessage: "Generation timed out" })
      .where(
        inArray(
          cheatsheetAvailabilityTable.id,
          staleCheatsheets.map((resource) => resource.id),
        ),
      )
  }

  const staleCourseIds = new Set(staleCourses.map((resource) => resource.id))
  const staleCheatsheetIds = new Set(staleCheatsheets.map((resource) => resource.id))

  return [
    ...coursesAvailability.map((resource) => ({
      type: "course" as const,
      resourceId: resource.courseId,
      id: resource.id,
      topic: resource.topic,
      status: staleCourseIds.has(resource.id) ? ("failed" as const) : resource.status,
      errorMessage: staleCourseIds.has(resource.id)
        ? "Generation timed out"
        : resource.errorMessage,
      createdAt: resource.createdAt,
    })),
    ...cheatsheetsAvailability.map((resource) => ({
      type: "cheatsheet" as const,
      resourceId: resource.cheatsheetId,
      id: resource.id,
      topic: resource.topic,
      status: staleCheatsheetIds.has(resource.id) ? ("failed" as const) : resource.status,
      errorMessage: staleCheatsheetIds.has(resource.id)
        ? "Generation timed out"
        : resource.errorMessage,
      createdAt: resource.createdAt,
    })),
  ]
})
