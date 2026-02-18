import z from "zod/v4"
import db from "~~/server/db"

const getCoursesQuerySchema = z.object({
  mine: z
    .enum(["true", "false", "1", "0"])
    .optional()
    .default("false")
    .transform((value) => value === "true" || value === "1"),
})

export default defineEventHandler(async (event) => {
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
      chapters: true,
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
