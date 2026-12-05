export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const session = await getUserSession(event)

  const cheatsheets = await db.query.cheatsheetsTable.findMany({
    where: session.user
      ? {
          OR: [{ isPublic: true }, { userId: session.user.id }],
        }
      : {
          isPublic: true,
        },
  })

  return cheatsheets
})
