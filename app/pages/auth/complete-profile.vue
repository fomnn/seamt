<script lang="ts" setup>
import type { AuthFormField, FormSubmitEvent } from "@nuxt/ui"
import type { z } from "zod"
import { CompleteProfileBodySchema } from "~~/shared/validations/auth"

type Schema = z.output<typeof CompleteProfileBodySchema>

const { t } = useI18n()
const localePath = useLocalePath()

const fields: AuthFormField[] = [
  {
    name: "name",
    type: "text",
    label: t("pages.auth-complete-profile.form.fields.name.label"),
    placeholder: t("pages.auth-complete-profile.form.fields.name.placeholder"),
    required: true,
  },
]

const isLoading = ref(false)

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
  isLoading.value = true

  try {
    await $fetch("/api/auth/complete-profile", {
      method: "POST",
      body: data,
    })
    isLoading.value = false
    await navigateTo(localePath("index"))
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="mx-auto flex w-full max-w-4xl flex-col items-center gap-12 px-6 pb-20 pt-12">
    <UPageCard class="w-full max-w-md">
      <UAuthForm
        :description="$t('pages.auth-complete-profile.form.description')"
        :fields
        icon="i-lucide-user"
        :loading="isLoading"
        :schema="CompleteProfileBodySchema"
        :title="$t('pages.auth-complete-profile.form.title')"
        @submit="onSubmit"
      />
    </UPageCard>
  </main>
</template>
