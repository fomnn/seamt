<script lang="ts" setup>
import type { AuthFormField, ButtonProps, FormSubmitEvent } from "@nuxt/ui"
import type { LocationQueryValue } from "vue-router"
import type { z } from "zod"
import { LoginBodySchema } from "~~/shared/validations/auth"

type Schema = z.output<typeof LoginBodySchema>

const { t } = useI18n()
const localePath = useLocalePath()
const { fetch: fetchUserSession, openInPopup, loggedIn, user } = useUserSession()
const route = useRoute()
const toast = useToast()
const userName = useUserName()

const fields: AuthFormField[] = [
  {
    name: "email",
    type: "email",
    label: t("pages.auth-login.form.fields.email.label"),
    placeholder: t("pages.auth-login.form.fields.email.placeholder"),
    required: true,
    defaultValue: "asep@example.com",
  },
  {
    name: "password",
    label: t("pages.auth-login.form.fields.password.label"),
    type: "password",
    placeholder: t("pages.auth-login.form.fields.password.placeholder"),
    required: true,
    defaultValue: "qwert123",
  },
]

const providers: ButtonProps[] = [
  {
    label: "Google",
    icon: "i-simple-icons-google",
    onClick: () => {
      openInPopup("/auth/google")
    },
  },
]

const isLoading = ref(false)
const redirectQuery = Array.isArray(route.query.redirect)
  ? route.query.redirect[0]
  : (route.query.redirect as LocationQueryValue | undefined)
const redirectTarget = redirectQuery ?? localePath("resources-public")
const isHandlingAuthRedirect = ref(false)

async function handleAuthenticatedSession() {
  if (isHandlingAuthRedirect.value) {
    return
  }

  isHandlingAuthRedirect.value = true

  try {
    const profile = await $fetch("/api/auth/me")

    if (!profile?.name) {
      userName.value = {
        userId: user.value?.id ?? null,
        name: null,
      }

      const query = redirectQuery
        ? {
            redirect: redirectQuery,
          }
        : undefined

      await navigateTo({
        path: localePath("auth-complete-profile"),
        query,
      })
      return
    }

    userName.value = {
      userId: user.value?.id ?? null,
      name: profile.name,
    }

    await navigateTo(redirectTarget)
  } catch (error) {
    console.error("Failed to resolve authenticated redirect:", error)
  } finally {
    isHandlingAuthRedirect.value = false
  }
}

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
  isLoading.value = true

  try {
    await $fetch("/api/auth/login", {
      method: "POST",
      body: data,
    })
    await fetchUserSession()
    toast.add({
      title: t("pages.auth-login.toast.success"),
      color: "success",
    })
    await handleAuthenticatedSession()
  } catch (error) {
    console.error(error)
    toast.add({
      title: t("pages.auth-login.toast.failure"),
      color: "warning",
    })
  } finally {
    isLoading.value = false
  }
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
          :fields
          :providers
          icon="i-lucide-user"
          :loading="isLoading"
          :schema="LoginBodySchema"
          :title="$t('pages.auth-login.form.title')"
          @submit="onSubmit"
        />
      </UPageCard>
    </main>
  </div>
</template>
