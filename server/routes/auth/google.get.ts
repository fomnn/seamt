import { profilesTable, usersTable } from "~~/server/db/schema"

export default defineOAuthGoogleEventHandler({
  async onSuccess(event, { user }) {
    const db = useDatabase(event)

    let dbUser = await db.query.usersTable.findFirst({
      where: {
        email: user.email,
      },
    })

    dbUser ??= await db
      .insert(usersTable)
      .values({
        email: user.email,
        oauthProvider: "google",
      })
      .returning()
      .then(([u]) => u)

    if (!dbUser) {
      throw createError({
        statusCode: 500,
        statusMessage: "Something went wrong",
        message: "Failed to create user",
      })
    }

    await db
      .insert(profilesTable)
      .values({
        name: user.name,
        avatarUrl: user.picture,
        userId: dbUser.id,
      })
      .onConflictDoNothing({
        target: profilesTable.userId,
      })

    await setUserSession(event, {
      user: {
        id: dbUser.id,
        email: dbUser.email,
      },
    })

    return sendRedirect(event, "/")
  },
  onError(event, error) {
    console.error("Google OAuth error:", error)
    setCookie(event, "toast_error", "An error occurred during Google OAuth. Please try again.")
    return sendRedirect(event, "/")
  },
})
