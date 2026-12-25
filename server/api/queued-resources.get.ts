import { inArray } from "drizzle-orm"
import { STALE_GENERATION_TIMEOUT_MS } from "~~/server/constants/resource-creation"
import { cheatsheetAvailabilityTable, courseAvailabilityTable } from "~~/server/db/schema"

export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const session = await requireUserSession(event)

  const coursesAvailability = await db.query.courseAvailabilityTable.findMany({
    where: {
      OR: [
        {
          status: "in_progress",
        },
        {
          status: {
            in: ["generated", "failed"],
          },
          createdAt: {
            gte: new Date(Date.now() - 1000 * 60 * 60 * 24),
          },
        },
      ],
      userId: session.user.id,
    },
  })

  const cheatsheetsAvailability = await db.query.cheatsheetAvailabilityTable.findMany({
    where: {
      OR: [
        {
          status: "in_progress",
        },
        {
          status: {
            in: ["generated", "failed"],
          },
          createdAt: {
            gte: new Date(Date.now() - 1000 * 60 * 60 * 24),
          },
        },
      ],
      userId: session.user.id,
    },
  })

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

  const staleIds = new Set([
    ...staleCourses.map((resource) => resource.id),
    ...staleCheatsheets.map((resource) => resource.id),
  ])

  const resourcesAvailability = [
    ...coursesAvailability.map((resource) => ({
      ...(staleIds.has(resource.id)
        ? { ...resource, status: "failed" as const, errorMessage: "Generation timed out" }
        : resource),
      type: "course" as const,
      resourceId: resource.courseId,
    })),
    ...cheatsheetsAvailability.map((resource) => ({
      ...(staleIds.has(resource.id)
        ? { ...resource, status: "failed" as const, errorMessage: "Generation timed out" }
        : resource),
      type: "cheatsheet" as const,
      resourceId: resource.cheatsheetId,
    })),
  ].toSorted((a, b) => {
    if (!a.createdAt || !b.createdAt) {
      return 0
    }
    return b.createdAt.getTime() - a.createdAt.getTime()
  })

  return resourcesAvailability
})
