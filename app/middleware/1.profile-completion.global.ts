export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, fetch, user } = useUserSession()
  await fetch()
  const userName = useUserName()
  const routeName = to.name?.toString() ?? ""

  if (routeName.startsWith("auth-complete-profile")) {
    return
  }

  if (!loggedIn.value) {
    userName.value = {
      userId: null,
      name: null,
    }
    return
  }

  if (userName.value.userId !== user.value?.id) {
    userName.value = {
      userId: user.value?.id ?? null,
      name: null,
    }
  }

  if (!userName.value.name) {
    try {
      // const profile = await $fetch("/api/auth/me")
      // if (!profile?.name) {
      //   return navigateTo({
      //     path: localePath("auth-complete-profile"),
      //     query: {
      //       redirect: to.fullPath,
      //     },
      //   })
      // }
      // userName.value = {
      //   userId: user.value?.id ?? null,
      //   name: profile.name,
      // }
    } catch (error) {
      console.error("Failed to fetch username:", error)
    }
  }
})
