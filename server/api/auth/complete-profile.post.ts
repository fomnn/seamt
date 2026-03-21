import { CompleteProfileBodySchema } from "#shared/validations/auth"
import { profilesTable } from "~~/server/db/schema"

export default defineEventHandler(async (event) => {
  const db = useDatabase(event)
  const { name } = await readValidatedBody(event, CompleteProfileBodySchema.parse)
  const { user } = await requireUserSession(event)

  const insertedProfile = await db
    .insert(profilesTable)
    .values({
      userId: user.id,
      name,
    })
    .onConflictDoNothing({
      target: profilesTable.userId,
    })

  if (!insertedProfile.meta.changes) {
    throw createError({
      statusCode: 409,
      statusMessage: "Conflict",
      message: "Profile already exists",
    })
  }

  return sendNoContent(event)
})
