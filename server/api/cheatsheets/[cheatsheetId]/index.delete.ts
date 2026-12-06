import { eq } from "drizzle-orm"
import { cheatsheetAvailabilityTable, cheatsheetsTable } from "~~/server/db/schema"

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
    setResponseStatus(event, 204)
    return null
  }

  await db.batch([
    db.delete(cheatsheetsTable).where(eq(cheatsheetsTable.id, cheatsheetId)),
    db
      .delete(cheatsheetAvailabilityTable)
      .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId)),
  ])

  await invalidateCheatsheetCache(cheatsheetId)

  setResponseStatus(event, 204)
})
