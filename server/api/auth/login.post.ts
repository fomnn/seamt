import { DrizzleQueryError } from 'drizzle-orm'
import { LoginBodySchema } from '~~/shared/validations/auth'

export default defineEventHandler(async (event) => {
  const { email, password } = await readValidatedBody(event, LoginBodySchema.parse)

  const db = getDb(event)

  try {
    const user = await db.query.usersTable.findFirst({
      where: (usersTable, { eq }) => eq(usersTable.email, email),
    })

    if (!user) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid credentials',
      })
    }

    const isPasswordValid = await verifyPassword(user.password, password)

    if (!isPasswordValid) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid credentials',
      })
    }

    await setUserSession(event, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })

    await event.context.cloudflare.env.QUEUE.send('login success')

    return user
  }
  catch (error) {
    if (error instanceof DrizzleQueryError) {
      throw createError({
        statusCode: 500,
        statusMessage: error.message,
      })
    }
    throw error
  }
})
