<script lang="ts" setup>
import type { NotAnEmptyString } from "~/types/NotAnEmptyString"

const { t } = useI18n()
const route = useTypedLocaleRoute("courses-courseId-chapters-chapterId")
const { loggedIn } = useUserSession()

const { data: course } = await useFetch(`/api/courses/${route.params.courseId as NotAnEmptyString}`)
const { data: chapter } = await useFetch(
  () => `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`,
)
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`)

const { data: progress } = await useFetch(() => `/api/courses/${route.params.courseId}/progress`)

const orderedChapters = computed(() =>
  [...(chapters.value ?? [])].sort((a, b) => a.order - b.order),
)

const activeChapterId = computed(() => chapter.value?.id)

const progressByChapterId = computed(() => {
  const map = new Map<string, { completed: boolean }>()

  for (const row of progress.value?.chapters ?? []) {
    map.set(row.chapterId, { completed: row.completed })
  }

  return map
})

const completedCount = computed(() => progress.value?.completedCount ?? 0)
const totalChapters = computed(() => progress.value?.totalChapters ?? chapters.value?.length ?? 0)
</script>

<template>
  <aside class="lg:w-72 shrink-0 h-full">
    <div class="flex flex-col gap-6 border-r border-muted h-full">
      <div class="border-b border-muted py-6 pl-4 pr-4">
        <p class="text-xs font-semibold uppercase tracking-[0.3em] text-toned">
          {{ $t("sidebar.course_progress") }}
        </p>
        <h2 class="mt-3 text-lg font-semibold">
          {{ course?.topic }}
        </h2>
        <p v-if="loggedIn" class="mt-2 text-xs text-toned">
          {{ completedCount }} / {{ totalChapters }} {{ $t("sidebar.chapters_done") }}
        </p>
      </div>

      <nav class="pl-4 pr-4">
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-toned">
          {{ $t("sidebar.chapter_navigation") }}
        </p>
        <ul class="flex flex-col gap-2">
          <li v-for="chapterData in orderedChapters" :key="chapterData.id">
            <NuxtLinkLocale
              class="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold rounded-md hover:border-slate-600 border border-muted"
              :class="{
                'border-accented bg-linear-to-br from-transparent from-45% via-s-pink/30 via-70% to-s-purple/55 to-80% text-toned':
                  chapterData.id === activeChapterId,
              }"
              :to="{
                name: 'courses-courseId-chapters-chapterId',
                params: { courseId: route.params.courseId, chapterId: chapterData.id },
              }"
            >
              <span class="flex flex-col gap-1">
                <span>{{ $t("sidebar.chapter") }} {{ chapterData.order }}</span>
                <span
                  class="text-[10px] font-normal"
                  :class="{ 'text-highlighted': chapterData.id === activeChapterId }"
                  >{{ chapterData.title }}</span
                >
              </span>
              <Icon
                v-if="loggedIn && progressByChapterId.get(chapterData.id)?.completed"
                name="i-lucide-check-circle-2"
                class="h-4 w-4 text-success"
              />
            </NuxtLinkLocale>
          </li>
        </ul>
      </nav>
    </div>
  </aside>
</template>
