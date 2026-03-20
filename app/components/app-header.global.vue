<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui"
import type { Locale } from "#i18n"
import * as nuxtUiLocales from "@nuxt/ui/locale"

const { t } = useI18n()
const { loggedIn, clear } = useUserSession()
const { clearAllResources } = useRecentlyQueuedResourcesStore()
const route = useLocaleRoute()
const { locale, setLocale, localeCodes } = useI18n()
const localePath = useLocalePath()

const localeOptions = computed(() => localeCodes.value.map((code) => nuxtUiLocales[code]))

const isOpenMenu = ref(false)

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: t("nav.home"),
    to: localePath("index"),
    active: route.name === "index",
  },
  {
    label: t("nav.public_resources"),
    to: localePath("resources-public"),
    active: route.name === "resources-public",
  },
  {
    label: t("nav.create"),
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
  clearAllResources()
  await navigateTo(localePath("auth-login"))
}
</script>

<template>
  <UHeader mode="modal" title="Seamt">
    <UNavigationMenu :items="items" />

    <template #body>
      <UNavigationMenu class="-mx-2.5" :items="items" orientation="vertical" />
      <ULocaleSelect
        :model-value="locale"
        :locales="localeOptions"
        @update:model-value="(e) => setLocale(e as Locale)"
        :ui="{ base: 'block sm:hidden mt-4' }"
      />
    </template>
    <!-- <template #bottom>
    </template> -->

    <template #right>
      <UColorModeSwitch />
      <ULocaleSelect
        :model-value="locale"
        :locales="localeOptions"
        @update:model-value="(e) => setLocale(e as Locale)"
        :ui="{ base: 'hidden sm:block' }"
      />

      <template v-if="!loggedIn">
        <UButton :to="localePath('auth-login')" variant="link"> {{ $t("common.login") }} </UButton>
        <UButton :to="localePath('auth-signup')"> {{ $t("common.signup") }} </UButton>
      </template>
      <template v-else>
        <UPopover v-model:open="isOpenMenu">
          <UButton variant="ghost">
            <Icon class="text-2xl" name="lucide:circle-user" />
          </UButton>
          <template #content>
            <div class="p-4 flex flex-col gap-1 min-w-42" @click="isOpenMenu = false">
              <UButton :to="localePath('resources-mine')" variant="ghost">
                {{ $t("nav.your_resources") }}
              </UButton>
              <UButton :to="localePath('resources-queued')" variant="ghost">
                {{ $t("nav.queued_resources") }}
              </UButton>
              <UButton variant="ghost" @click="logout"> {{ $t("common.logout") }} </UButton>
            </div>
          </template>
        </UPopover>
      </template>
    </template>
  </UHeader>
</template>
