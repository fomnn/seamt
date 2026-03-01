import { DrizzleQueryError } from "drizzle-orm"
import { usersTable } from "~~/server/db/schema"
import { SignupBodySchema } from "~~/shared/validations/auth"

export default eventHandler(async (event) => {
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { email, password, name } = await readValidatedBody(event, SignupBodySchema.parse)

  try {
    const emailExists = await db.query.usersTable.findFirst({
      where: {
        email,
      },
    })

    if (emailExists) {
      throw createError({
        statusCode: 400,
        statusMessage: "Email already exists",
      })
    }

    const hashedPassword = await hashPassword(password)

    const [user] = await db
      .insert(usersTable)
      .values({
        id: crypto.randomUUID(),
        email,
        name,
        password: hashedPassword,
      })
      .returning()

    if (!user) {
      throw createError({
        statusCode: 500,
        statusMessage: "Something went wrong",
        message: "Failed to create user",
      })
    }

    await setUserSession(event, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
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
