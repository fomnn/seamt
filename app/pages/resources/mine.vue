<script lang="ts" setup>
type CourseListItem = {
  id: string
  topic: string
  description: string
  isPublic: boolean
}

const PAGE_SIZE = 24
const { t } = useI18n()

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")
const requestFetch = useRequestFetch()

const { data: firstPage } = await useAsyncData("my-courses", () =>
  requestFetch<CourseListItem[]>("/api/courses", {
    query: { mine: "1", limit: PAGE_SIZE, offset: 0 },
  }),
)

const extraCourses = ref<CourseListItem[]>([])
const courses = computed(() => [...(firstPage.value ?? []), ...extraCourses.value])
const hasMore = ref((firstPage.value?.length ?? 0) === PAGE_SIZE)
const isLoadingMore = ref(false)

async function loadMore() {
  if (isLoadingMore.value || !hasMore.value) {
    return
  }

  isLoadingMore.value = true

  try {
    const page = await requestFetch<CourseListItem[]>("/api/courses", {
      query: { mine: "1", limit: PAGE_SIZE, offset: courses.value.length },
    })

    extraCourses.value.push(...page)
    hasMore.value = page.length === PAGE_SIZE
  } finally {
    isLoadingMore.value = false
  }
}

const coursesGrids = computed(() =>
  courses.value.map((course) => ({
    title: course.topic,
    description: course.description,
    to: getDynamicLocalePath("courses-courseId-overview", { courseId: course.id }),
    isPublic: course.isPublic,
    courseId: course.id,
  })),
)

useSeoMeta({
  title: t("pages.resources-mine.meta.title"),
  description: t("pages.resources-mine.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})

definePageMeta({
  middleware: "auth-only",
})
</script>

<template>
  <UContainer class="space-y-8">
    <UPageHeader
      :description="$t('pages.resources-mine.header.description')"
      :headline="$t('pages.resources-mine.header.headline')"
      :title="$t('pages.resources-mine.header.title')"
    />

    <template v-if="resourceType === 'courses'">
      <UEmpty
        v-if="!coursesGrids?.length"
        icon="i-solar-book-2-line-duotone"
        :title="$t('pages.resources-mine.empty.title')"
        :description="$t('pages.resources-mine.empty.description')"
        class="py-16"
      />
      <UPageGrid v-else>
        <ResourceCard
          v-for="(course, index) in coursesGrids"
          :key="index"
          icon="i-solar-book-2-line-duotone"
          v-bind="course"
          editable
        />
      </UPageGrid>

      <div v-if="hasMore" class="flex justify-center">
        <UButton variant="outline" :loading="isLoadingMore" @click="loadMore">
          {{ $t("common.load_more") }}
        </UButton>
      </div>
    </template>
  </UContainer>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
