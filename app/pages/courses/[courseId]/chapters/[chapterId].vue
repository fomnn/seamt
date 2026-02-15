<script lang="ts" setup>
const route = useRoute("courses-courseId-chapters-chapterId")

const { data: chapter } = await useFetch(
  `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`,
)
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`)
const { data: subChapters } = await useFetch(
  `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/subchapters`,
)

const totalChapters = chapters.value?.length
const currentChapterOrder = chapter.value?.order
const previousChapterId = currentChapterOrder
  ? chapters.value?.[currentChapterOrder - 2]?.id
  : undefined
const nextChapterId = currentChapterOrder ? chapters.value?.[currentChapterOrder]?.id : undefined

definePageMeta({
  layout: "detail-course",
})

useSeoMeta({
  title: `${chapter?.value?.title ?? "Chapter"} | Seamt`,
  description: "Pelajari materi ini dan uji pemahaman kamu dengan kuis interaktif.",
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <div class="">
    <UContainer class="flex flex-col gap-12 pb-24 lg:flex-row">
      <CourseSubchapterSidebar />

      <main class="flex-1 space-y-12">
        <header class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
          <p class="text-xs font-semibold uppercase tracking-[0.3em] text-slate-300">
            Bab {{ currentChapterOrder }}
          </p>
          <h1 class="mt-3 text-3xl font-semibold text-white sm:text-4xl">
            {{ chapter?.title }}
          </h1>
          <p class="mt-3 text-sm text-slate-300 sm:text-base">
            {{ chapter?.description }}
          </p>
        </header>

        <section class="space-y-8">
          <CourseSubchapterCard
            v-for="subChapter in subChapters"
            :key="subChapter.id"
            v-bind="subChapter"
          />
        </section>

        <CourseSubchapterQuiz />

        <footer
          class="flex w-full flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <div
            v-if="currentChapterOrder && totalChapters"
            class="flex w-full justify-between items-center gap-3 text-xs text-slate-300"
          >
            <NuxtLink
              v-if="currentChapterOrder > 1"
              class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40"
              prefetch
              :to="`/courses/${route.params.courseId}/chapters/${previousChapterId}`"
            >
              ← Bab sebelumnya
            </NuxtLink>
            <div v-else class="" />
            <NuxtLink
              class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-white transition hover:border-white/40"
              :to="`/courses/${route.params.courseId}/overview`"
            >
              Daftar semua bab
            </NuxtLink>
            <NuxtLink
              v-if="currentChapterOrder < totalChapters"
              class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-200"
              prefetch
              :to="`/courses/${route.params.courseId}/chapters/${nextChapterId}`"
            >
              Bab berikutnya →
            </NuxtLink>
            <div v-else class="" />
          </div>
        </footer>
      </main>
    </UContainer>
  </div>
</template>
