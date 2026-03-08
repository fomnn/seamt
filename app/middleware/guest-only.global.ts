export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch } = useUserSession()
  await fetch()
  const localePath = useLocalePath()

  if (loggedIn.value && to.name.startsWith("auth-")) {
    return navigateTo(localePath("index"))
  }
})
