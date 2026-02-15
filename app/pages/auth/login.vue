<script lang="ts" setup>
import type { AuthFormField, FormSubmitEvent } from "@nuxt/ui"
import type { LocationQueryValue } from "vue-router"
import type { z } from "zod"
import { LoginBodySchema } from "~~/shared/validations/auth"

type Schema = z.output<typeof LoginBodySchema>

const fields: AuthFormField[] = [
  {
    name: "email",
    type: "email",
    label: "Email",
    placeholder: "Enter your email",
    required: true,
    defaultValue: "asep@example.com",
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
    required: true,
    defaultValue: "qwert123",
  },
]

const { fetch: fetchUserSession, loggedIn, user } = useUserSession()
const route = useRoute()
const toast = useToast()

const isLoading = ref(false)
const redirectQuery = route.query.redirect as LocationQueryValue | undefined

async function onSubmit({ data }: FormSubmitEvent<Schema>) {
  isLoading.value = true

  try {
    await $fetch("/api/auth/login", {
      method: "POST",
      body: data,
    })
    isLoading.value = false
    await fetchUserSession()
    console.log("is login success: ", loggedIn.value)
    console.log("user: ", user.value)
    toast.add({
      title: "Berhasil Login",
      color: "success",
    })
    await navigateTo(redirectQuery ?? "/resources/public")
  } catch (error) {
    console.error(error)
    toast.add({
      title: "Gagal Login",
      color: "warning",
    })
  } finally {
    isLoading.value = false
  }
}

useSeoMeta({
  title: "Login | Seamt",
  description:
    "Masuk ke akun kamu untuk melanjutkan mengelola materi, belajar bersama tim, dan memantau progres.",
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <div class="">
    <main class="mx-auto flex w-full max-w-4xl flex-col items-center gap-12 px-6 pb-20">
      <UAlert
        v-if="redirectQuery"
        color="warning"
        :description="`you'll go to page ${redirectQuery}`"
        title="You have to login first if you want to access the page"
        variant="subtle"
      />
      <UPageCard class="w-full max-w-md">
        <UAuthForm
          description="Masuk ke akun kamu untuk melanjutkan mengelola materi, belajar bersama tim, dan memantau progres."
          :fields="fields"
          icon="i-lucide-user"
          :loading="isLoading"
          :schema="LoginBodySchema"
          title="Login"
          @submit="onSubmit"
        />
      </UPageCard>
    </main>
  </div>
</template>
