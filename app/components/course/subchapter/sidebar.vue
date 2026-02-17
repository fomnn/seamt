<script lang="ts" setup>
import type { NotAnEmptyString } from "~/types/NotAnEmptyString"

const route = useRoute("courses-courseId-chapters-chapterId")

const { data: course } = await useFetch(`/api/courses/${route.params.courseId as NotAnEmptyString}`)
const { data: chapter } = await useFetch(
  () => `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`,
)
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`)

const orderedChapters = computed(() => {
  return chapters.value?.sort((a, b) => a.order - b.order)
})

const currentChapterOrder = computed(() => chapter.value?.order)
</script>

<template>
  <aside class="lg:w-72 shrink-0 h-full">
    <div class="flex flex-col gap-6 border-r border-muted h-full">
      <div class="border-b border-muted py-6 px-4">
        <p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
          Progress kursus - {{ route.params.chapterId }}
        </p>
        <h2 class="mt-3 text-lg font-semibold text-white">
          {{ course?.topic }}
        </h2>
      </div>

      <nav class="px-4">
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
          Navigasi bab
        </p>
        <ul class="flex flex-col gap-2">
          <li v-for="(chapterData, index) in orderedChapters" :key="chapterData.id">
            <NuxtLink
              class="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold rounded-md hover:border-slate-600 border border-muted"
              :class="{
                'border-accented bg-linear-to-br from-transparent from-45% via-s-pink/30 via-70% to-s-purple/55 to-80% text-white':
                  index + 1 === currentChapterOrder,
              }"
              :to="`/courses/${route.params.courseId}/chapters/${chapterData.id}`"
            >
              <span class="flex flex-col gap-1">
                <span>Bab {{ chapterData.order }}</span>
                <span
                  class="text-[10px] font-normal text-slate-300"
                  :class="{ 'text-white/90': index === currentChapterOrder }"
                  >{{ chapterData.title }}</span
                >
              </span>
              <!-- <span v-if="chapter.status === 'completed'">✔️</span>
									<span v-else-if="chapter.status === 'in-progress'">🟡</span>
									<span v-else>○</span> -->
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </div>
  </aside>
</template>
