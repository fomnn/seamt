<script lang="ts" setup>
const { t } = useI18n()
const route = useTypedLocaleRoute("courses-courseId-chapters-chapterId")

const { data: chapter, error: chapterError } = await useFetch(
  `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`,
)
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`)
const { data: subChapters } = await useFetch(
  `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/subchapters`,
)

if (chapterError.value) {
  throw createError(chapterError.value)
}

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
  description: t("pages.course-chapter.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <main class="">
    <div class="border-b border-muted pb-6 sm:pb-8">
      <p class="text-xs font-semibold uppercase tracking-[0.2em] sm:tracking-[0.3em] text-toned">
        {{ $t("pages.course-chapter.header.chapter") }} {{ currentChapterOrder }}
      </p>
      <h1 class="mt-2 sm:mt-3 text-2xl sm:text-3xl lg:text-4xl font-semibold">
        {{ chapter?.title }}
      </h1>
      <p class="mt-2 sm:mt-3 text-sm text-toned">
        {{ chapter?.description }}
      </p>
    </div>

    <section class="py-6 sm:py-8">
      <CourseSubchapterCard
        v-for="subChapter in subChapters"
        :key="subChapter.id"
        v-bind="subChapter"
      />
    </section>

    <CourseSubchapterQuiz />

    <footer class="border-t border-white/10 pt-6 sm:pt-8">
      <div
        v-if="currentChapterOrder && totalChapters"
        class="flex w-full flex-col gap-3 sm:flex-row sm:justify-between sm:items-center"
      >
        <div class="flex w-full justify-between items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          <!-- @vue-expect-error -->
          <NuxtLinkLocale
            v-if="previousChapterId && currentChapterOrder > 1"
            class="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 px-3 sm:px-4 py-2 font-semibold transition hover:border-white/40"
            prefetch
            :to="`/courses/${route.params.courseId}/chapters/${previousChapterId}`"
          >
            <span class="hidden sm:inline">←</span>
            <span class="sm:hidden">←</span>
            <span class="hidden sm:inline">{{
              $t("pages.course-chapter.navigation.previous")
            }}</span>
            <span class="sm:hidden">{{
              $t("pages.course-chapter.navigation.previous_short")
            }}</span>
          </NuxtLinkLocale>
          <div v-else class="" />
          <!-- @vue-expect-error -->
          <NuxtLinkLocale
            class="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 px-3 sm:px-4 py-2 font-semibold transition hover:border-white/40"
            :to="`/courses/${route.params.courseId}/overview`"
          >
            <span class="hidden sm:inline">{{
              $t("pages.course-chapter.navigation.all_chapters")
            }}</span>
            <span class="sm:hidden">{{
              $t("pages.course-chapter.navigation.all_chapters_short")
            }}</span>
          </NuxtLinkLocale>
          <!-- @vue-ignore RouteNamedMapI18n is not typed correctly, idk why -->
          <NuxtLinkLocale
            v-if="currentChapterOrder < totalChapters && nextChapterId"
            class="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white px-3 sm:px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-200"
            prefetch
            :to="`/courses/${route.params.courseId}/chapters/${nextChapterId}`"
          >
            <span class="hidden sm:inline">{{ $t("pages.course-chapter.navigation.next") }} →</span>
            <span class="sm:hidden">{{ $t("pages.course-chapter.navigation.next_short") }} →</span>
          </NuxtLinkLocale>
          <div v-else class="" />
        </div>
      </div>
    </footer>
  </main>
</template>
