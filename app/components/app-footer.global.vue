<script lang="ts" setup>
import type { NavigationMenuItem } from "@nuxt/ui"

const { t } = useI18n()
const currentUnLocaleRouteName = useCurrentUnLocaleRouteName()
const localePath = useLocalePath()

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: t("nav.home"),
    to: localePath("index"),
    active: currentUnLocaleRouteName === "index",
  },
  {
    label: t("nav.public_resources"),
    to: localePath("resources-public"),
    active: currentUnLocaleRouteName === "resources-public",
  },
  {
    label: t("nav.create"),
    to: localePath("generate"),
    active: currentUnLocaleRouteName === "generate",
  },
])
</script>

<template>
  <UFooter class="print:hidden">
    <template #left>
      <p class="text-muted text-sm">Copyright © {{ new Date().getFullYear() }}</p>
    </template>

    <UNavigationMenu :items="items" variant="link" />
  </UFooter>
</template>
