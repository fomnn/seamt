<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui"

const { loggedIn, clear } = useUserSession()
const route = useRoute()

const isOpenMenu = ref(false)

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Home",
    to: "/",
    active: route.name === "index",
  },
  {
    label: "Public Resources",
    to: "/resources/public",
    active: route.name === "resources-public",
  },
  {
    label: "Create",
    to: "/generate",
    active: route.name === "generate",
  },
  // {
  // 	label: "About",
  // 	to: "/about",
  // 	active: route.name === "about",
  // },
])

async function logout() {
  await clear()
  await navigateTo("/auth/login")
}
</script>

<template>
  <header class="bg-muted mx-12 mt-4 h-14 rounded-xl fixed top-0 left-0 right-0">
    <div>Seamt</div>
  </header>
</template>
