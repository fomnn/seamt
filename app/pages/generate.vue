<script lang="ts" setup>
import type { z } from "zod"
import type { GenerationBodySchema } from "~~/shared/validations/course-creation"

const { loggedIn } = useUserSession()
const toast = useToast()
const formGenerateRef = useTemplateRef("formGenerateRef")

const topic = ref("ts generics")
const visibility = ref<"public" | "private">("public")

const isLoading = ref(false)
let generationType: GenerationType

function submitGenerateCourseButtonClicked(type: GenerationType) {
  generationType = type
  formGenerateRef.value?.submit()
}

async function generateCourse() {
  isLoading.value = true

  const body: z.infer<typeof GenerationBodySchema> = {
    topic: topic.value,
    type: generationType,
    visibility: visibility.value,
  }

  await $fetch("/api/generate", {
    method: "POST",
    body,
    onResponse: () => {
      isLoading.value = false
    },
  })

  toast.add({
    title: generationType === "course" ? "Generating course" : "Generating cheatsheet",
    description:
      generationType === "course"
        ? "Please wait while we generate your course"
        : "Please wait while we generate your cheatsheet",
    color: "info",
  })
}

useSeoMeta({
  title: "Generate Course or Cheatsheet | Seamt",
  description: "Buat materi baru dengan cepat dan mudah.",
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer class="flex flex-col gap-4">
    <UPageHeader
      description="Enter a topic and AI will handle the rest."
      headline="Generate Content"
      title="Buat materi baru dengan cepat dan mudah."
    />
    <UAlert
      v-if="!loggedIn"
      :actions="[
        {
          label: 'Login',
          variant: 'soft',
          color: 'primary',
          to: '/auth/login?redirect=/generate',
        },
        {
          label: 'Signup',
          variant: 'soft',
          color: 'secondary',
          to: '/auth/signup?redirect=/generate',
        },
      ]"
      color="warning"
      description="You have to logged in first to generate you own course"
      icon="solar:login-2-line-duotone"
      title="You're not logged in yet!"
      variant="soft"
    />
    <UForm ref="formGenerateRef" class="space-y-6" @submit.prevent="generateCourse">
      <UFormField
        description="What do you want to learn about? (e.g. 'Advanced Vue Composition API', 'Cooking Pasta')"
        label="Topic"
        name="topic"
        required
      >
        <UInput
          id="topic"
          v-model="topic"
          class="w-full"
          :disabled="!loggedIn"
          icon="solar:text-field-focus-line-duotone"
          placeholder="e.g. TypeScript Generics"
          size="lg"
          type="text"
        />
      </UFormField>

      <UFormField
        description="Choose who can see this resource after it's generated."
        label="Visibility"
        name="visibility"
      >
        <VisibilitySelector v-model="visibility" :disabled="!loggedIn" />
      </UFormField>
    </UForm>
    <div class="flex items-center justify-between gap-4">
      <div class="text-xs text-gray-500 flex items-center gap-1">
        <UIcon name="solar:info-circle-line-duotone" />
        <span>Generation usually takes 2-3 minutes.</span>
      </div>
      <div class="flex gap-3">
        <!-- <UButton
          class="cursor-pointer"
          color="neutral"
          :disabled="!loggedIn || isLoading"
          icon="solar:document-text-line-duotone"
          label="Generate Cheatsheet"
          variant="ghost"
          @click="submitGenerateCourseButtonClicked('cheatsheet')"
        /> -->
        <UButton
          class="cursor-pointer"
          :disabled="!loggedIn || isLoading"
          icon="solar:play-stream-line-duotone"
          label="Generate Course"
          :loading="isLoading"
          @click="submitGenerateCourseButtonClicked('course')"
        />
      </div>
    </div>
  </UContainer>
</template>
