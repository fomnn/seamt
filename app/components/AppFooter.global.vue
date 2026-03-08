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
  // {
  // 	label: "About",
  // 	to: "/about",
  // 	active: currentUnLocaleRouteName === "about",
  // },
])
</script>

<template>
  <UFooter>
    <template #left>
      <p class="text-muted text-sm">Copyright © {{ new Date().getFullYear() }}</p>
    </template>

    <UNavigationMenu :items="items" variant="link" />

    <!-- <template #right>
			<UButton
				aria-label="Discord"
				color="neutral"
				icon="i-simple-icons-discord"
				target="_blank"
				to="https://go.nuxt.com/discord"
				variant="ghost"
			/>
			<UButton
				aria-label="X"
				color="neutral"
				icon="i-simple-icons-x"
				target="_blank"
				to="https://go.nuxt.com/x"
				variant="ghost"
			/>
			<UButton
				aria-label="GitHub"
				color="neutral"
				icon="i-simple-icons-github"
				target="_blank"
				to="https://github.com/nuxt/nuxt"
				variant="ghost"
			/>
		</template> -->
  </UFooter>
</template>
