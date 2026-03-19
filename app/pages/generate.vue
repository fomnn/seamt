<script lang="ts" setup>
import type { z } from "zod"
import type { GenerationBodySchema } from "~~/shared/validations/course-creation"

const { t } = useI18n()
const { loggedIn } = useUserSession()
const toast = useToast()
const formGenerateRef = useTemplateRef("formGenerateRef")
const { addResource } = useRecentlyQueuedResourcesStore()
const localePath = useLocalePath()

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

  const { courseAvailability } = await $fetch("/api/generate", {
    method: "POST",
    body,
    onResponse: () => {
      isLoading.value = false
    },
  })

  if (courseAvailability) {
    addResource(courseAvailability.courseId, topic.value)
  }

  toast.add({
    title:
      generationType === "course"
        ? t("pages.generate.toast.generating_course.title")
        : t("pages.generate.toast.generating_cheatsheet.title"),
    description:
      generationType === "course"
        ? t("pages.generate.toast.generating_course.description")
        : t("pages.generate.toast.generating_cheatsheet.description"),
    color: "info",
  })
}

useSeoMeta({
  title: t("pages.generate.meta.title"),
  description: t("pages.generate.meta.description"),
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
      :description="$t('pages.generate.header.description')"
      :headline="$t('pages.generate.header.headline')"
      :title="$t('pages.generate.header.title')"
    />
    <UAlert
      v-if="!loggedIn"
      :actions="[
        {
          label: $t('pages.generate.alert.buttons.login'),
          variant: 'soft',
          color: 'primary',
          to: `${localePath('auth-login')}?redirect=${localePath('generate')}`,
        },
        {
          label: $t('pages.generate.alert.buttons.signup'),
          variant: 'soft',
          color: 'secondary',
          to: `${localePath('auth-signup')}?redirect=${localePath('generate')}`,
        },
      ]"
      color="warning"
      :description="$t('pages.generate.alert.description')"
      icon="solar:login-2-line-duotone"
      :title="$t('pages.generate.alert.title')"
      variant="soft"
    />
    <UForm ref="formGenerateRef" class="space-y-6" @submit.prevent="generateCourse">
      <UFormField
        :description="$t('pages.generate.form.topic.description')"
        :label="$t('pages.generate.form.topic.label')"
        name="topic"
        required
      >
        <UInput
          id="topic"
          v-model="topic"
          class="w-full"
          :disabled="!loggedIn"
          icon="solar:text-field-focus-line-duotone"
          :placeholder="$t('pages.generate.form.topic.placeholder')"
          size="lg"
          type="text"
        />
      </UFormField>

      <UFormField
        :description="$t('pages.generate.form.visibility.description')"
        :label="$t('pages.generate.form.visibility.label')"
        name="visibility"
      >
        <VisibilitySelector v-model="visibility" :disabled="!loggedIn" />
      </UFormField>
    </UForm>
    <div class="flex items-center justify-between gap-4">
      <div class="text-xs text-gray-500 flex items-center gap-1">
        <UIcon name="solar:info-circle-line-duotone" />
        <span>{{ $t("pages.generate.info") }}</span>
      </div>
      <div class="flex gap-3">
        <!-- <UButton
          class="cursor-pointer"
          color="neutral"
          :disabled="!loggedIn || isLoading"
          icon="solar:document-text-line-duotone"
          :label="$t('pages.generate.form.buttons.generate_cheatsheet')"
          variant="ghost"
          @click="submitGenerateCourseButtonClicked('cheatsheet')"
        /> -->
        <UButton
          class="cursor-pointer"
          :disabled="!loggedIn || isLoading"
          icon="solar:play-stream-line-duotone"
          :label="$t('pages.generate.form.buttons.generate_course')"
          :loading="isLoading"
          @click="submitGenerateCourseButtonClicked('course')"
        />
      </div>
    </div>
  </UContainer>
</template>
