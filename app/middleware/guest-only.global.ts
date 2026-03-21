export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch } = useUserSession()
  await fetch()
  const localePath = useLocalePath()

  if (
    loggedIn.value &&
    to.name?.toString().startsWith("auth-") &&
    !to.name.toString().startsWith("auth-complete-profile")
  ) {
    return navigateTo(localePath("index"))
  }
})
