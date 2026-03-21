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

    if (!user.password) {
      if (user.oauthProvider) {
        throw createError({
          statusCode: 400,
          statusMessage: `Please log in using ${user.oauthProvider}`,
        })
      } else {
        throw createError({
          statusCode: 400,
          statusMessage: "Invalid credentials",
        })
      }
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
      },
    })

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
