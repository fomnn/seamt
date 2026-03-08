<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui"
import type { Locale } from "#i18n"
import * as nuxtUiLocales from "@nuxt/ui/locale"

const { loggedIn, clear } = useUserSession()
const route = useLocaleRoute()
const { locale, setLocale, localeCodes } = useI18n()
const localePath = useLocalePath()

const localeOptions = computed(() => localeCodes.value.map((code) => nuxtUiLocales[code]))

const isOpenMenu = ref(false)

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: "Home",
    to: localePath("index"),
    active: route.name === "index",
  },
  {
    label: "Public Resources",
    to: localePath("resources-public"),
    active: route.name === "resources-public",
  },
  {
    label: "Create",
    to: localePath("generate"),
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
  await navigateTo(localePath("auth-login"))
}
</script>

<template>
  <UHeader mode="modal" title="Seamt">
    <UNavigationMenu :items="items" />

    <template #body>
      <UNavigationMenu class="-mx-2.5" :items="items" orientation="vertical" />
    </template>

    <template #right>
      <UColorModeSwitch />
      <ULocaleSelect
        :model-value="locale"
        :locales="localeOptions"
        @update:model-value="(e) => setLocale(e as Locale)"
      />

      <template v-if="!loggedIn">
        <UButton :to="localePath('auth-login')" variant="link"> Masuk </UButton>
        <UButton :to="localePath('auth-signup')"> Daftar </UButton>
      </template>
      <template v-else>
        <UPopover v-model:open="isOpenMenu">
          <UButton variant="ghost">
            <Icon class="text-2xl" name="lucide:circle-user" />
          </UButton>
          <template #content>
            <div class="p-4 flex flex-col gap-1 min-w-42" @click="isOpenMenu = false">
              <UButton :to="localePath('resources-mine')" variant="ghost"> Your Courses or Cheatsheets </UButton>
              <UButton :to="localePath('resources-queued')" variant="ghost"> Queued Resources </UButton>
              <UButton variant="ghost" @click="logout"> Logout </UButton>
            </div>
          </template>
        </UPopover>
      </template>
    </template>
  </UHeader>
</template>
