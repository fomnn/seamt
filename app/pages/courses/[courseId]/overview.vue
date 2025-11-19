<script lang="ts" setup>
import type { NotAnEmptyString } from '~/types/NotAnEmptyString'

const route = useRoute('courses-courseId-overview')

const { data: course } = await useFetch(`/api/courses/${route.params.courseId as NotAnEmptyString}`)

const courseTitle = course.value?.topic
const courseDescription = course.value?.description
const chapters = course.value?.chapters

// const activeChapterIndex = ref(1)

const totalChapters = chapters?.length ?? 0
const completedCount = ref(1)
const inProgressCount = ref(1)
// const activeChapter = ref(1)

const isAllChaptersOpen = ref(false)

// function goToCurrentChapter() {
//   const current = chapters.value[activeChapterIndex.value]
//   if (!current)
//     return
//   openChapter(current)
// }

function openChapter(chapterId: string) {
  return navigateTo(`/courses/${route.params.courseId}/chapters/${chapterId}`)
}

function startCourse() {
  const firstChapter = chapters?.[0]
  if (!firstChapter)
    return
  openChapter(firstChapter.id)
}

function toggleAllChapters() {
  isAllChaptersOpen.value = !isAllChaptersOpen.value
}

// function chapterStatusBadge(status: ChapterStatus) {
//   if (status === 'completed')
//     return 'Selesai'
//   if (status === 'in-progress')
//     return 'Sedang dipelajari'
//   return 'Belum dibuka'
// }

definePageMeta({
  layout: 'detail-course',
})
</script>

<template>
  <div class="">
    <main class="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pb-24">
      <section class="grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
        <div class="space-y-6">
          <div class="space-y-4">
            <h1 class="text-4xl font-semibold text-white sm:text-5xl">
              {{ courseTitle }}
            </h1>
            <p class="text-sm text-slate-300 sm:text-base">
              {{ courseDescription }}
            </p>
          </div>

          <div class="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <h2 class="text-sm font-semibold uppercase tracking-[0.3em] text-slate-300">
              Progress Bab
            </h2>
            <div class="mt-6 flex flex-col gap-4">
              <div class="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span class="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-emerald-200">
                  <span class="h-2 w-2 rounded-full bg-emerald-400" />
                  {{ completedCount }}/{{ totalChapters }} selesai
                </span>
                <span class="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-amber-200">
                  <span class="h-2 w-2 rounded-full bg-amber-300" />
                  {{ inProgressCount }} bab aktif
                </span>
                <span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-300">
                  <span class="h-2 w-2 rounded-full bg-slate-400" />
                  {{ totalChapters - completedCount - inProgressCount }} menunggu
                </span>
              </div>

              <div class="flex flex-wrap gap-3">
                <button
                  v-for="(chapter, index) in chapters"
                  :key="chapter.id"
                  class="flex min-w-[140px] items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/10"
                  :class="{
                    // 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100': chapter.status === 'completed',
                    // 'border-amber-400/50 bg-amber-500/15 text-amber-100': chapter.status === 'in-progress',
                  }"
                  type="button"
                  @click="openChapter(chapter.id)"
                >
                  <span>Bab {{ index + 1 }}</span>
                  <!-- <span v-if="chapter.status === 'completed'">✔️</span>
                  <span v-else-if="chapter.status === 'in-progress'">🟡</span>
                  <span v-else>○</span> -->
                </button>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row">
            <AppButton class="flex-1" @click="startCourse">
              Mulai dari Bab 1
            </AppButton>
            <AppButton variant="secondary" @click="toggleAllChapters">
              Lihat Semua Bab
            </AppButton>
          </div>
        </div>

        <!-- <SectionDetailCourseProgressCheckpoint
          v-if="activeChapter"
          :active-chapter
          :active-chapter-index
          :total-chapters="chapters.length"
          @go-to-current-chapter="goToCurrentChapter"
        /> -->
      </section>

      <section class="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
        <header class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-lg font-semibold text-white">
              Daftar Bab
            </h2>
            <p class="text-sm text-slate-300">
              Pilih bab untuk melompat langsung ke kontennya.
            </p>
          </div>
          <button
            class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40"
            type="button"
            @click="toggleAllChapters"
          >
            Lihat Semua Bab
            <span aria-hidden="true">→</span>
          </button>
        </header>
        <div class="mt-6 grid gap-4 md:grid-cols-2">
          <AppCard
            v-for="(chapter, index) in chapters"
            :key="chapter.id"
            class="flex flex-col gap-3"
            :is-without-background-white-opacity="true"
            size="sm"
          >
            <div class="flex items-center justify-between text-xs text-slate-300">
              <span class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white">
                Bab {{ index + 1 }}
              </span>
              <span class="text-slate-400">{{ chapter.estimatedTimeReading }} menit</span>
            </div>
            <h3 class="text-base font-semibold text-white">
              {{ chapter.title }}
            </h3>
            <p class="text-sm text-slate-300">
              {{ chapter.description }}
            </p>
            <div class="flex items-center justify-between text-xs text-slate-400">
              <!-- <span>{{ chapterStatusBadge(chapter.status) }}</span> -->
              <button
                class="inline-flex items-center gap-1 font-semibold text-indigo-200 transition hover:text-indigo-100 cursor-pointer"
                type="button"
                @click="openChapter(chapter.id)"
              >
                Buka
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </AppCard>
        </div>
      </section>
    </main>

    <transition name="fade">
      <div
        v-if="isAllChaptersOpen"
        class="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 px-4"
        @click.self="toggleAllChapters"
      >
        <div class="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-900/90 p-6 shadow-2xl backdrop-blur">
          <header class="flex items-center justify-between text-white">
            <h2 class="text-lg font-semibold">
              Semua Bab
            </h2>
            <button
              class="text-sm text-slate-300 transition hover:text-white"
              type="button"
              @click="toggleAllChapters"
            >
              Tutup
            </button>
          </header>
          <div class="mt-6 space-y-4">
            <article
              v-for="(chapter, index) in chapters"
              :key="chapter.id"
              class="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200"
            >
              <div class="flex flex-col gap-1">
                <span class="text-xs text-slate-400">Bab {{ index + 1 }}</span>
                <p class="text-sm font-semibold text-white">
                  {{ chapter.title }}
                </p>
                <p class="text-xs text-slate-400">
                  {{ chapter.estimatedTimeReading }} menit
                </p>
              </div>
              <button
                class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40"
                type="button"
                @click="openChapter(chapter.id)"
              >
                Buka bab
                <span aria-hidden="true">→</span>
              </button>
            </article>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
