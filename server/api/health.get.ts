export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const users = await db.query.usersTable.findMany({
    limit: 10,
  })

  return users
})
