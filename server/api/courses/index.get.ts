import * as v from "valibot"

const pageSizeSchema = v.pipe(
  v.union([v.string(), v.number()]),
  v.transform(Number),
  v.integer(),
  v.minValue(1),
  v.maxValue(50),
)

const offsetSchema = v.pipe(
  v.union([v.string(), v.number()]),
  v.transform(Number),
  v.integer(),
  v.minValue(0),
)

const getCoursesQuerySchema = v.object({
  mine: v.pipe(
    v.optional(v.picklist(["true", "false", "1", "0"]), "false"),
    v.transform((value) => value === "true" || value === "1"),
  ),
  limit: v.optional(pageSizeSchema, 24),
  offset: v.optional(offsetSchema, 0),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { mine, limit, offset } = await getValidatedQuery(event, (query) =>
    v.parse(getCoursesQuerySchema, query),
  )

  const session = await getUserSession(event)

  if (mine && !session.user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
      message: "You must be logged in to view your courses",
    })
  }

  const courses = await db.query.coursesTable.findMany({
    columns: {
      id: true,
      topic: true,
      description: true,
      isPublic: true,
      publishedAt: true,
    },
    with: {
      user: {
        columns: {
          id: true,
        },
        with: {
          profile: {
            columns: {
              name: true,
            },
          },
        },
      },
    },
    where: {
      publishedAt: {
        isNotNull: true,
      },
      archivedAt: {
        isNull: true,
      },
      ...(mine && session.user
        ? {
            userId: session.user.id,
          }
        : {
            isPublic: true,
          }),
    },
    orderBy: {
      publishedAt: "desc",
    },
    limit,
    offset,
  })

  return courses
})
