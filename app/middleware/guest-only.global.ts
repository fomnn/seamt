export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch } = useUserSession()
  await fetch()
  const localePath = useLocalePath()
  const routeName = to.name?.toString() ?? ""

  if (loggedIn.value && routeName.startsWith("auth-")) {
    return navigateTo(localePath("index"))
  }
})
