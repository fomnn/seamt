import z from "zod/v4"

const getCoursesQuerySchema = z.object({
  mine: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .default("false")
    .transform((value) => value === "true" || value === "1"),
})

export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { mine } = await getValidatedQuery(event, getCoursesQuerySchema.parse)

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
