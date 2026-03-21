export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch } = useUserSession()
  await fetch()
  const username = useUserName()
  const localePath = useLocalePath()

  if (
    !username.value &&
    loggedIn.value &&
    !to.name?.toString().startsWith("auth-complete-profile")
  ) {
    try {
      const name = await $fetch("/api/auth/me")
      if (!name?.name) {
        return navigateTo(localePath("auth-complete-profile"))
      }
      username.value = name?.name ?? null
    } catch (error) {
      console.error("Failed to fetch username:", error)
    }
  }
})
