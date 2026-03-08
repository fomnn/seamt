<script lang="ts" setup>
import type { NavigationMenuItem } from "@nuxt/ui"

const currentUnLocaleRouteName = useCurrentUnLocaleRouteName()
const localePath = useLocalePath()

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Home",
    to: localePath("index"),
    active: currentUnLocaleRouteName === "index",
  },
  {
    label: "Courses",
    to: localePath("resources-public"),
    active: currentUnLocaleRouteName === "resources-public",
  },
  {
    label: "Create",
    to: localePath("generate"),
    active: currentUnLocaleRouteName === "generate",
  },
])
</script>

<template>
  <UFooter>
    <template #left>
      <p class="text-muted text-sm">Copyright © {{ new Date().getFullYear() }}</p>
    </template>

    <UNavigationMenu :items="items" variant="link" />
  </UFooter>
</template>
