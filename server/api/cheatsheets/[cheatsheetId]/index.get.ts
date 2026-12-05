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

  return cheatsheet
})
