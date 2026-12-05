<script lang="ts" setup>
const { t } = useI18n()
const route = useTypedLocaleRoute("courses-courseId-chapters-chapterId")
const { loggedIn } = useUserSession()

const { data: chapter, error: chapterError } = await useFetch(
  () => `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}`,
)
const { data: chapters } = await useFetch(`/api/courses/${route.params.courseId}/chapters`)
const { data: subChapters } = await useFetch(
  () => `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/subchapters`,
)

if (chapterError.value) {
  throw createError(chapterError.value)
}

const { data: progress, refresh: refreshProgress } = await useFetch(
  () => `/api/courses/${route.params.courseId}/progress`,
)

const chapterCompleted = computed(
  () =>
    progress.value?.chapters?.find((row) => row.chapterId === chapter.value?.id)?.completed ??
    false,
)

async function markVisited() {
  if (!loggedIn.value || !chapter.value) {
    return
  }

  await $fetch(
    `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/progress`,
    {
      method: "PUT",
      body: { action: "visit" },
    },
  )
}

async function toggleChapterComplete() {
  if (!loggedIn.value || !chapter.value) {
    return
  }

  await $fetch(
    `/api/courses/${route.params.courseId}/chapters/${route.params.chapterId}/progress`,
    {
      method: "PUT",
      body: { action: chapterCompleted.value ? "uncomplete" : "complete" },
    },
  )

  await refreshProgress()
}

watch(
  () => route.params.chapterId,
  () => {
    markVisited()
  },
  { immediate: true },
)

const totalChapters = chapters.value?.length
const currentChapterOrder = chapter.value?.order
const previousChapterId = currentChapterOrder
  ? chapters.value?.[currentChapterOrder - 2]?.id
  : undefined
const nextChapterId = currentChapterOrder ? chapters.value?.[currentChapterOrder]?.id : undefined

const chapterRoute = (chapterId: string) => ({
  name: "courses-courseId-chapters-chapterId" as const,
  params: { courseId: route.params.courseId, chapterId },
})
const previousChapterRoute = previousChapterId ? chapterRoute(previousChapterId) : undefined
const nextChapterRoute = nextChapterId ? chapterRoute(nextChapterId) : undefined
const overviewRoute = {
  name: "courses-courseId-overview" as const,
  params: { courseId: route.params.courseId },
}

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
      <UButton
        v-if="loggedIn"
        class="mb-6"
        :color="chapterCompleted ? 'success' : 'neutral'"
        :icon="chapterCompleted ? 'i-lucide-check-circle-2' : 'i-lucide-circle'"
        variant="soft"
        @click="toggleChapterComplete"
      >
        {{
          chapterCompleted
            ? $t("pages.course-chapter.progress.marked_done")
            : $t("pages.course-chapter.progress.mark_done")
        }}
      </UButton>

      <div
        v-if="currentChapterOrder && totalChapters"
        class="flex w-full flex-col gap-3 sm:flex-row sm:justify-between sm:items-center"
      >
        <div class="flex w-full justify-between items-center gap-2 sm:gap-3 text-xs sm:text-sm">
          <NuxtLinkLocale
            v-if="previousChapterId && currentChapterOrder > 1"
            class="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 px-3 sm:px-4 py-2 font-semibold transition hover:border-white/40"
            prefetch
            :to="previousChapterRoute"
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
          <NuxtLinkLocale
            class="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 px-3 sm:px-4 py-2 font-semibold transition hover:border-white/40"
            :to="overviewRoute"
          >
            <span class="hidden sm:inline">{{
              $t("pages.course-chapter.navigation.all_chapters")
            }}</span>
            <span class="sm:hidden">{{
              $t("pages.course-chapter.navigation.all_chapters_short")
            }}</span>
          </NuxtLinkLocale>
          <NuxtLinkLocale
            v-if="currentChapterOrder < totalChapters && nextChapterId"
            class="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-white px-3 sm:px-4 py-2 font-semibold text-slate-900 transition hover:bg-slate-200"
            prefetch
            :to="nextChapterRoute"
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
