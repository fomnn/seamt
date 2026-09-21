<script lang="ts" setup>
import type { ButtonProps } from "@nuxt/ui"
import type { LocationQueryValue, RouteLocationNormalizedLoaded } from "vue-router"

const { t } = useI18n()
const localePath = useLocalePath()
const { openInPopup, loggedIn } = useUserSession()
const route = useRoute() as RouteLocationNormalizedLoaded

const providers: ButtonProps[] = [
  {
    label: "Google",
    icon: "i-simple-icons-google",
    onClick: () => {
      openInPopup("/auth/google")
    },
  },
]

const redirectQuery = Array.isArray(route.query.redirect)
  ? route.query.redirect[0]
  : (route.query.redirect as LocationQueryValue | undefined)
const redirectTarget = redirectQuery ?? localePath("index")
const isHandlingAuthRedirect = ref(false)

async function handleAuthenticatedSession() {
  if (isHandlingAuthRedirect.value) {
    return
  }

  isHandlingAuthRedirect.value = true

  await navigateTo(redirectTarget)

  isHandlingAuthRedirect.value = false
}

watch(loggedIn, async (newLoggedIn) => {
  if (newLoggedIn) {
    await handleAuthenticatedSession()
  }
})

useSeoMeta({
  title: t("pages.auth-login.meta.title"),
  description: t("pages.auth-login.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <div class="">
    <main class="mx-auto flex w-full max-w-4xl flex-col items-center gap-12 px-6 pb-20 pt-12">
      <UAlert
        v-if="redirectQuery"
        color="warning"
        :description="$t('pages.auth-login.alert.description', { page: redirectQuery })"
        :title="$t('pages.auth-login.alert.title')"
        variant="subtle"
      />
      <UPageCard class="w-full max-w-md">
        <UAuthForm
          :description="$t('pages.auth-login.form.description')"
          :providers
          icon="i-lucide-user"
          :title="$t('pages.auth-login.form.title')"
        />
      </UPageCard>
    </main>
  </div>
</template>
