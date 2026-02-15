<script lang="ts" setup>
import type { NotAnEmptyString } from "~/types/NotAnEmptyString"

const route = useRoute("courses-courseId-chapters-chapterId")

const { data: course } = await useFetch(`/api/courses/${route.params.courseId as NotAnEmptyString}`)
const { data: chapter } = await useFetch(
  `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`,
)
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`)

const totalChapters = chapters.value?.length
const currentChapterOrder = chapter.value?.order
const progressPercent = computed(() => 55)
</script>

<template>
  <aside class="lg:w-72 shrink-0">
    <div class="sticky top-6 flex flex-col gap-6">
      <div class="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
        <p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
          Progress kursus
        </p>
        <h2 class="mt-3 text-lg font-semibold text-white">
          {{ course?.topic }}
        </h2>
        <p class="mt-2 text-xs text-slate-300">
          {{ course?.description }}
        </p>
        <div class="mt-6">
          <div class="flex items-center justify-between text-xs text-slate-300">
            <span>{{ progressPercent }}% selesai</span>
            <span>{{ currentChapterOrder }}/{{ totalChapters }}</span>
          </div>
          <div class="mt-2 h-2 w-full rounded-full bg-white/10">
            <div
              class="h-2 rounded-full bg-linear-to-r from-indigo-400 via-sky-400 to-emerald-400"
              :style="{ width: `${progressPercent}%` }"
            />
          </div>
        </div>
      </div>

      <nav class="rounded-3xl border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur">
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
          Navigasi bab
        </p>
        <ul class="flex flex-col gap-2">
          <li v-for="(chapterData, index) in chapters" :key="chapterData.id">
            <NuxtLink
              class="flex w-full items-center justify-between rounded-2xl border border-white/10 px-4 py-3 text-left text-xs font-semibold transition hover:border-white/20 hover:bg-white/10"
              :class="{
                'border-white/40 bg-white/20 text-white': index + 1 === currentChapterOrder,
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
