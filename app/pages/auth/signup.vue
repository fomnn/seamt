<script lang="ts" setup>
import type { AuthFormField, ButtonProps, FormSubmitEvent } from "@nuxt/ui"
import type { z } from "zod"
import { ref } from "vue"
import { SignupBodySchema } from "~~/shared/validations/auth"

type Schema = z.output<typeof SignupBodySchema>

const { t } = useI18n()
const toast = useToast()
const { fetch: fetchUserSession, openInPopup } = useUserSession()
const isLoading = ref(false)

const fields: AuthFormField[] = [
  {
    name: "name",
    type: "text",
    label: t("pages.auth-signup.form.fields.name.label"),
    placeholder: t("pages.auth-signup.form.fields.name.placeholder"),
    required: true,
    defaultValue: "asep",
  },
  {
    name: "email",
    type: "email",
    label: t("pages.auth-signup.form.fields.email.label"),
    placeholder: t("pages.auth-signup.form.fields.email.placeholder"),
    required: true,
    defaultValue: "asep@example.com",
  },
  {
    name: "password",
    label: t("pages.auth-signup.form.fields.password.label"),
    type: "password",
    placeholder: t("pages.auth-signup.form.fields.password.placeholder"),
    required: true,
    defaultValue: "qwert123",
  },
  {
    name: "agree",
    label: t("pages.auth-signup.form.fields.terms.label"),
    type: "checkbox",
    defaultValue: true,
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

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
  isLoading.value = true

  try {
    await $fetch("/api/auth/signup", {
      method: "POST",
      body: data,
    })

    await fetchUserSession()
    toast.add({
      title: t("pages.auth-signup.toast.success"),
      color: "success",
    })
    await navigateTo("/resources/public")
  } catch (error) {
    console.error(error)
    toast.add({
      title: t("pages.auth-signup.toast.failure"),
      color: "warning",
    })
  } finally {
    isLoading.value = false
  }
}

useSeoMeta({
  title: t("pages.auth-signup.meta.title"),
  description: t("pages.auth-signup.meta.description"),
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
      <UPageCard class="w-full max-w-md">
        <UAuthForm
          :description="$t('pages.auth-signup.form.description')"
          :fields
          :providers
          icon="i-lucide-user-plus"
          :loading="isLoading"
          :schema="SignupBodySchema"
          :title="$t('pages.auth-signup.form.title')"
          @submit="onSubmit"
        />
      </UPageCard>
    </main>
  </div>
</template>
