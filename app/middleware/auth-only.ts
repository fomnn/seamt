export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch } = useUserSession()
  await fetch()
  const localePath = useLocalePath()

  if (!loggedIn.value) {
    return navigateTo({
      path: localePath("auth-login"),
      query: {
        redirect: to.fullPath,
      },
    })
  }
})
