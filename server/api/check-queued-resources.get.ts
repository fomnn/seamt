import { z } from "zod"

const querySchema = z.object({
  courseIds: z.union([z.string(), z.array(z.string())]).optional(),
})

export default defineEventHandler(async (event) => {
  const db = useDatabase(event)

  const session = await requireUserSession(event)

  const { courseIds } = await getValidatedQuery(event, querySchema.parse)

  if (!courseIds) {
    return []
  }

  const courseIdsArray = Array.isArray(courseIds) ? courseIds : [courseIds].filter(Boolean)

  const queuedResources = await db.query.courseAvailabilityTable.findMany({
    where: {
      status: "in_progress",
      userId: session.user.id,
      courseId: {
        in: courseIdsArray,
      },
    },
    columns: {
      id: true,
      courseId: true,
      topic: true,
    },
  })
  console.log(queuedResources)

  return queuedResources
})
