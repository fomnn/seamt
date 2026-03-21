export default defineEventHandler(async (event) => {
  const { user } = await getUserSession(event)

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: "Unauthorized",
    })
  }

  const db = useDatabase(event)

  const profile = await db.query.profilesTable.findFirst({
    where: {
      userId: user.id,
    },
  })

  return profile
})
