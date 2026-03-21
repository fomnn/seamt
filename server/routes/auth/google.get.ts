import { usersTable } from "~~/server/db/schema"

export default defineOAuthGoogleEventHandler({
  // oxlint-disable-next-line no-unused-vars
  async onSuccess(event, { user, tokens }) {
    const db = useDatabase(event)

    let user2 = await db.query.usersTable.findFirst({
      where: {
        email: user.email,
      },
    })

    user2 ??= await db
      .insert(usersTable)
      .values({
        email: user.email,
        oauthProvider: "google",
      })
      .returning()
      .then(([u]) => u)

    if (!user2) {
      throw createError({
        statusCode: 500,
        statusMessage: "Something went wrong",
        message: "Failed to create user",
      })
    }

    await setUserSession(event, {
      user: {
        id: user2.id,
        email: user2.email,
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
