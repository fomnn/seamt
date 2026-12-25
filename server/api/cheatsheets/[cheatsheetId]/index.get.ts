import * as v from "valibot"
import { cachedCheatsheet } from "~~/server/db/queries/cheatsheet"

const DetailCheatsheetParamsSchema = v.object({
  cheatsheetId: v.string(),
})

export default eventHandler(async (event) => {
  const { cheatsheetId } = await getValidatedRouterParams(event, (params) =>
    v.parse(DetailCheatsheetParamsSchema, params),
  )
  const session = await getUserSession(event)

  const cheatsheet = await cachedCheatsheet(event, cheatsheetId)

  if (!cheatsheet) {
    throw createError({ statusCode: 404, statusMessage: "Cheatsheet not found" })
  }

  if (!cheatsheet.isPublic && session.user?.id !== cheatsheet.userId) {
    throw createError({
      statusCode: 403,
      statusMessage: "You are not allowed to access this cheatsheet",
    })
  }

  // The source course can be private, so only its owner ever sees the link.
  if (session.user?.id === cheatsheet.userId) {
    if (cheatsheet.sourceCourseId) {
      const db = useDatabase(event)
      const sourceCourse = await db.query.coursesTable.findFirst({
        where: { id: cheatsheet.sourceCourseId },
        columns: {
          id: true,
          topic: true,
        },
      })

      return { ...cheatsheet, sourceCourse }
    }

    return cheatsheet
  }

  const { sourceCourseId, ...publicCheatsheet } = cheatsheet

  void sourceCourseId

  return publicCheatsheet
})
