export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const cheatsheets = await db.query.cheatsheetsTable.findMany()

  return cheatsheets
})
