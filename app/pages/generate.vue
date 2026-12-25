<script lang="ts" setup>
type CourseOption = {
  id: string
  topic: string
}

const { t } = useI18n()
const { loggedIn } = useUserSession()
const toast = useToast()
const formGenerateRef = useTemplateRef("formGenerateRef")
const { addResource } = useRecentlyQueuedResourcesStore()
const localePath = useLocalePath()
const route = useRoute()

const generationType = ref<GenerationType>("course")
const cheatsheetSource = ref<"topic" | "course">("topic")
const topic = ref("")
const sourceCourseId = ref("")
const visibility = ref<"public" | "private">("private")
const isLoading = ref(false)

const queryType = route.query.type
if (queryType === "course" || queryType === "cheatsheet") {
  generationType.value = queryType
}

const queryCourseId = route.query.courseId
if (typeof queryCourseId === "string" && queryCourseId) {
  generationType.value = "cheatsheet"
  cheatsheetSource.value = "course"
  sourceCourseId.value = queryCourseId
}

const requestFetch = useRequestFetch()

const { data: courses, execute: loadCourseOptions } = await useAsyncData(
  "course-options",
  () => requestFetch<CourseOption[]>("/api/courses/options"),
  {
    immediate: false,
    default: () => [],
  },
)

if (loggedIn.value) {
  await loadCourseOptions()
}

const courseOptions = computed(() =>
  (courses.value ?? []).map((course) => ({
    label: course.topic,
    value: course.id,
  })),
)

const selectedCourse = computed(
  () => courses.value?.find((course) => course.id === sourceCourseId.value) ?? null,
)

const canSubmit = computed(() => {
  if (!loggedIn.value || isLoading.value) {
    return false
  }

  if (generationType.value === "course") {
    return topic.value.trim().length >= 3
  }

  if (cheatsheetSource.value === "course") {
    return Boolean(sourceCourseId.value)
  }

  return topic.value.trim().length >= 3
})

function submitGenerate() {
  formGenerateRef.value?.submit()
}

async function generateResource() {
  if (!canSubmit.value) {
    return
  }

  isLoading.value = true

  const body =
    generationType.value === "course"
      ? {
          type: "course" as const,
          topic: topic.value.trim(),
          visibility: visibility.value,
        }
      : cheatsheetSource.value === "course"
        ? {
            type: "cheatsheet" as const,
            sourceCourseId: sourceCourseId.value,
            visibility: visibility.value,
          }
        : {
            type: "cheatsheet" as const,
            topic: topic.value.trim(),
            visibility: visibility.value,
          }

  try {
    const { courseAvailability, cheatsheetAvailability } = await $fetch("/api/generate", {
      method: "POST",
      body,
    })

    if (courseAvailability) {
      addResource({
        type: "course",
        id: courseAvailability.courseId,
        topic: courseAvailability.topic,
      })
    }

    if (cheatsheetAvailability) {
      addResource({
        type: "cheatsheet",
        id: cheatsheetAvailability.cheatsheetId,
        topic: cheatsheetAvailability.topic,
      })
    }

    if (generationType.value === "course") {
      toast.add({
        title: t("pages.generate.toast.generating_course.title"),
        description: t("pages.generate.toast.generating_course.description"),
        color: "info",
      })
    } else if (cheatsheetSource.value === "course") {
      toast.add({
        title: t("pages.generate.toast.generating_cheatsheet_from_course.title"),
        description: t("pages.generate.toast.generating_cheatsheet_from_course.description", {
          course: selectedCourse.value?.topic ?? t("pages.generate.form.source.course.label"),
        }),
        color: "info",
      })
    } else {
      toast.add({
        title: t("pages.generate.toast.generating_cheatsheet.title"),
        description: t("pages.generate.toast.generating_cheatsheet.description"),
        color: "info",
      })
    }
  } catch (error) {
    toast.add({
      title: "Generation failed",
      description: error instanceof Error ? error.message : "Please try again.",
      color: "error",
    })
  } finally {
    isLoading.value = false
  }
}

const typeItems = computed(() => [
  {
    label: t("pages.generate.form.type.options.course"),
    value: "course",
    icon: "solar:book-2-line-duotone",
  },
  {
    label: t("pages.generate.form.type.options.cheatsheet"),
    value: "cheatsheet",
    icon: "solar:document-text-line-duotone",
  },
])

const sourceItems = computed(() => [
  {
    label: t("pages.generate.form.source.options.topic"),
    value: "topic",
    icon: "solar:text-field-focus-line-duotone",
  },
  {
    label: t("pages.generate.form.source.options.course"),
    value: "course",
    icon: "solar:course-up-line-duotone",
  },
])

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
      ]"
      color="warning"
      :description="$t('pages.generate.alert.description')"
      icon="solar:login-2-line-duotone"
      :title="$t('pages.generate.alert.title')"
      variant="soft"
    />
    <UForm ref="formGenerateRef" class="space-y-6" @submit.prevent="generateResource">
      <UFormField :label="$t('pages.generate.form.type.label')" name="type">
        <UTabs
          v-model="generationType"
          class="w-full"
          :content="false"
          :disabled="!loggedIn"
          :items="typeItems"
        />
      </UFormField>

      <template v-if="generationType === 'cheatsheet'">
        <UFormField
          :description="$t('pages.generate.form.source.description')"
          :label="$t('pages.generate.form.source.label')"
          name="cheatsheetSource"
        >
          <UTabs
            v-model="cheatsheetSource"
            class="w-full"
            :content="false"
            :disabled="!loggedIn"
            :items="sourceItems"
          />
        </UFormField>

        <UFormField
          v-if="cheatsheetSource === 'course'"
          :description="$t('pages.generate.form.source.course.description')"
          :label="$t('pages.generate.form.source.course.label')"
          name="sourceCourseId"
          required
        >
          <USelect
            v-model="sourceCourseId"
            class="w-full"
            :disabled="!loggedIn"
            icon="solar:course-up-line-duotone"
            :items="courseOptions"
            :placeholder="$t('pages.generate.form.source.course.placeholder')"
            size="lg"
          />
          <template #help>
            <span v-if="courseOptions.length === 0">
              {{ $t("pages.generate.form.source.course.empty") }}
            </span>
          </template>
        </UFormField>

        <UFormField
          v-if="cheatsheetSource === 'topic'"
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
      </template>

      <UFormField
        v-else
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
        <UButton
          class="cursor-pointer"
          :disabled="!canSubmit"
          :icon="
            generationType === 'course'
              ? 'solar:play-stream-line-duotone'
              : 'solar:document-text-line-duotone'
          "
          :label="
            generationType === 'course'
              ? $t('pages.generate.form.buttons.generate_course')
              : $t('pages.generate.form.buttons.generate_cheatsheet')
          "
          :loading="isLoading"
          @click="submitGenerate"
        />
      </div>
    </div>
  </UContainer>
</template>
