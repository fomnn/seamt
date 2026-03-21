import { CompleteProfileBodySchema } from "#shared/validations/auth"
import { profilesTable } from "~~/server/db/schema"

export default defineEventHandler(async (event) => {
  const db = useDatabase(event)
  const { name } = await readValidatedBody(event, CompleteProfileBodySchema.parse)
  const { user } = await requireUserSession(event)

  const existingProfile = await db.query.profilesTable.findFirst({
    where: {
      userId: user.id,
    },
  })

  if (existingProfile) {
    throw createError({
      statusCode: 409,
      statusMessage: "Conflict",
      message: "Profile already exists",
    })
  }

  await db.insert(profilesTable).values({
    userId: user.id,
    name,
  })

  return sendNoContent(event)
})
