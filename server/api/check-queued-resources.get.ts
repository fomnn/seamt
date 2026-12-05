import * as v from "valibot"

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

  return queuedResources
})
