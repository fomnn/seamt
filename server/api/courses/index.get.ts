import * as v from "valibot"

const getCoursesQuerySchema = v.object({
  mine: v.pipe(
    v.optional(v.picklist(["true", "false", "1", "0"]), "false"),
    v.transform((value) => value === "true" || value === "1"),
  ),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { mine } = await getValidatedQuery(event, (query) => v.parse(getCoursesQuerySchema, query))

  const session = await getUserSession(event)

  if (mine && !session.user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
      message: "You must be logged in to view your courses",
    })
  }

  const courses = await db.query.coursesTable.findMany({
    with: {
      user: {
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
      ...(mine && session.user
        ? {
            userId: session.user.id,
          }
        : {
            isPublic: true,
          }),
    },
  })

  return courses
})
