export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { user } = await requireUserSession(event)

  return await db.query.coursesTable.findMany({
    columns: {
      id: true,
      topic: true,
    },
    where: {
      userId: user.id,
      publishedAt: {
        isNotNull: true,
      },
      archivedAt: {
        isNull: true,
      },
    },
    orderBy: {
      publishedAt: "desc",
    },
  })
})
