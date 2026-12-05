import { inArray } from "drizzle-orm"
import * as v from "valibot"
import { STALE_GENERATION_TIMEOUT_MS } from "~~/server/constants/resource-creation"
import { courseAvailabilityTable } from "~~/server/db/schema"

const querySchema = v.object({
  courseIds: v.optional(v.union([v.string(), v.array(v.string())])),
})

export default defineEventHandler(async (event) => {
  const db = useDatabase(event)

  const session = await requireUserSession(event)

  const { courseIds } = await getValidatedQuery(event, (query) => v.parse(querySchema, query))

  if (!courseIds) {
    return []
  }

  const courseIdsArray = Array.isArray(courseIds) ? courseIds : [courseIds].filter(Boolean)

  const queuedResources = await db.query.courseAvailabilityTable.findMany({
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
    },
  })

  // A Worker can be killed before it marks a job as failed. Treat jobs that have
  // been in progress far longer than the queue time limit as failed, and persist
  // that only when there is actually something stale (the client polls often).
  const staleBefore = Date.now() - STALE_GENERATION_TIMEOUT_MS
  const staleResources = queuedResources.filter(
    (resource) =>
      resource.status === "in_progress" &&
      resource.createdAt !== null &&
      resource.createdAt.getTime() < staleBefore,
  )

  if (staleResources.length > 0) {
    await db
      .update(courseAvailabilityTable)
      .set({ status: "failed", errorMessage: "Generation timed out" })
      .where(
        inArray(
          courseAvailabilityTable.id,
          staleResources.map((resource) => resource.id),
        ),
      )
  }

  const staleIds = new Set(staleResources.map((resource) => resource.id))

  return queuedResources.map((resource) =>
    staleIds.has(resource.id)
      ? { ...resource, status: "failed" as const, errorMessage: "Generation timed out" }
      : resource,
  )
})
