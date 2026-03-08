import { DrizzleQueryError } from "drizzle-orm"
import { LoginBodySchema } from "~~/shared/validations/auth"

export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { email, password } = await readValidatedBody(event, LoginBodySchema.parse)

  try {
    const user = await db.query.usersTable.findFirst({
      where: {
        email,
      },
    })

    if (!user) {
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid credentials",
      })
    }

    const isPasswordValid = await verifyPassword(user.password, password)

    if (!isPasswordValid) {
      throw createError({
        statusCode: 400,
        statusMessage: "Invalid credentials",
      })
    }

    await setUserSession(event, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })

    const session = await getUserSession(event)
    console.debug("session", session)

    return user
  } catch (error) {
    if (error instanceof DrizzleQueryError) {
      throw createError({
        statusCode: 500,
        statusMessage: error.message,
      })
    }
    throw error
  }
})
