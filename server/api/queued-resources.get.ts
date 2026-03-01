export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const session = await requireUserSession(event)

  const coursesAvailability = await db.query.courseAvailabilityTable.findMany({
    where: {
      OR: [
        {
          status: "in_progress",
        },
        {
          status: "generated",
          createdAt: {
            gte: new Date(Date.now() - 1000 * 60 * 60 * 24),
          },
        },
      ],
      userId: session.user.id,
    },
  })

  const cheatsheetsAvailability = await db.query.cheatsheetAvailabilityTable.findMany({
    where: {
      OR: [
        {
          status: "in_progress",
        },
        {
          status: "generated",
          createdAt: {
            gte: new Date(Date.now() - 1000 * 60 * 60 * 24),
          },
        },
      ],
      userId: session.user.id,
    },
  })

  const resourcesAvailability = [...coursesAvailability, ...cheatsheetsAvailability].toSorted(
    (a, b) => {
      if (!a.createdAt || !b.createdAt) {
        return 0
      }
      return b.createdAt.getTime() - a.createdAt.getTime()
    },
  )

  return resourcesAvailability
})
