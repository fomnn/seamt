<script lang="ts" setup>
import type { StepperItem } from "@nuxt/ui"
import type { NotAnEmptyString } from "~/types/NotAnEmptyString"

const { t } = useI18n()
const route = useTypedLocaleRoute("courses-courseId-overview")
const localePath = useLocalePath()
const { loggedIn, user } = useUserSession()

const { data: course, error: courseError } = await useFetch(
  `/api/courses/${route.params.courseId as NotAnEmptyString}`,
)
const { data: chapters } = await useFetch(
  `/api/courses/${route.params.courseId as NotAnEmptyString}/chapters`,
)

if (courseError.value) {
  throw createError(courseError.value)
}

const { data: progress } = await useFetch(() => `/api/courses/${route.params.courseId}/progress`)

const progressByChapterId = computed(() => {
  const map = new Map<string, boolean>()

  for (const row of progress.value?.chapters ?? []) {
    map.set(row.chapterId, row.completed)
  }

  return map
})

const orderedChapters = computed(() => chapters.value?.sort((a, b) => a.order - b.order) ?? [])

const items = computed(
  () =>
    orderedChapters.value.map(
      (chapter) =>
        ({
          title: chapter.title,
          description: chapter.description,
          ui: {
            description: "line-clamp-1 text-sm",
          },
          to: getDynamicLocalePath("courses-courseId-chapters-chapterId", {
            courseId: route.params.courseId,
            chapterId: chapter.id,
          }),
        }) satisfies StepperItem,
    ) ?? [],
)

const courseTitle = computed(() => course.value?.topic)
const courseDescription = computed(() => course.value?.description)
const isOwner = computed(() => Boolean(user.value && course.value?.userId === user.value.id))
const createCheatsheetTo = computed(
  () => `${localePath("generate")}?type=cheatsheet&courseId=${route.params.courseId}`,
)

useSeoMeta({
  title: computed(() =>
    courseTitle.value ? `${courseTitle.value} | Seamt` : "Course Overview | Seamt",
  ),
  description:
    "Pelajari topik baru, perkuat dasar skill kamu, dan bagikan pengalaman belajar dengan komunitas global — tanpa perlu akun.",
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer class="space-y-8">
    <UPageHeader :description="courseDescription" headline="Course Overview" :title="courseTitle" />

    <div v-if="isOwner" class="flex justify-end">
      <UButton :to="createCheatsheetTo" icon="solar:document-text-line-duotone" variant="soft">
        {{ $t("pages.course-overview.create_cheatsheet") }}
      </UButton>
    </div>

    <div v-if="loggedIn && progress" class="space-y-2">
      <div class="flex items-center justify-between text-sm">
        <span class="text-toned">{{ $t("pages.course-overview.progress.label") }}</span>
        <span class="font-semibold">
          {{ progress.completedCount }} / {{ progress.totalChapters }}
        </span>
      </div>
      <UProgress :model-value="progress.percent" size="sm" />
    </div>

    <UPageGrid>
      <UPageCard
        v-for="(card, index) in items"
        :key="index"
        v-bind="card"
        spotlight
        :ui="{
          root: progressByChapterId.get(orderedChapters[index]?.id ?? '')
            ? 'border-emerald-500/30'
            : '',
        }"
      >
        <template #footer>
          <span
            v-if="loggedIn && progressByChapterId.get(orderedChapters[index]?.id ?? '')"
            class="text-xs text-success"
          >
            ✓ {{ $t("pages.course-overview.progress.done") }}
          </span>
        </template>
      </UPageCard>
    </UPageGrid>
  </UContainer>
</template>
