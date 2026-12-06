import { eq } from "drizzle-orm"
import { cheatsheetsTable } from "~~/server/db/schema"

export default defineEventHandler(async (event) => {
  const { cheatsheetId } = getValidatedRouterParamsByNames(event, "cheatsheetId")
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { user } = await requireUserSession(event)

  const cheatsheet = await db.query.cheatsheetsTable.findFirst({
    where: {
      id: cheatsheetId,
      userId: user.id,
    },
    columns: {
      id: true,
    },
  })

  if (!cheatsheet) {
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: "Cheatsheet not found",
    })
  }

  await db
    .update(cheatsheetsTable)
    .set({
      isPublic: false,
    })
    .where(eq(cheatsheetsTable.id, cheatsheetId))

  await invalidateCheatsheetCache(cheatsheetId)

  setResponseStatus(event, 204)
})
