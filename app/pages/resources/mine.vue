<script lang="ts" setup>
type CourseListItem = {
  id: string
  topic: string
  description: string
  isPublic: boolean
}

type CheatsheetListItem = {
  id: string
  title: string
  description: string
  isPublic: boolean
  sourceCourseId: string | null
}

const PAGE_SIZE = 24
const { t } = useI18n()

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")
const requestFetch = useRequestFetch()

const resourceTypeItems = computed(() => [
  {
    label: t("pages.resources.tabs.courses"),
    value: "courses",
    icon: "solar:book-2-line-duotone",
  },
  {
    label: t("pages.resources.tabs.cheatsheets"),
    value: "cheatsheets",
    icon: "solar:document-text-line-duotone",
  },
])

const { data: firstCoursePage } = await useAsyncData("my-courses", () =>
  requestFetch<CourseListItem[]>("/api/courses", {
    query: { mine: "1", limit: PAGE_SIZE, offset: 0 },
  }),
)

const extraCourses = ref<CourseListItem[]>([])
const courses = computed(() => [...(firstCoursePage.value ?? []), ...extraCourses.value])
const hasMoreCourses = ref((firstCoursePage.value?.length ?? 0) === PAGE_SIZE)
const isLoadingMoreCourses = ref(false)

async function loadMoreCourses() {
  if (isLoadingMoreCourses.value || !hasMoreCourses.value) {
    return
  }

  isLoadingMoreCourses.value = true

  try {
    const page = await requestFetch<CourseListItem[]>("/api/courses", {
      query: { mine: "1", limit: PAGE_SIZE, offset: courses.value.length },
    })

    extraCourses.value.push(...page)
    hasMoreCourses.value = page.length === PAGE_SIZE
  } finally {
    isLoadingMoreCourses.value = false
  }
}

const { data: firstCheatsheetPage } = await useAsyncData("my-cheatsheets", () =>
  requestFetch<CheatsheetListItem[]>("/api/cheatsheets", {
    query: { mine: "1", limit: PAGE_SIZE, offset: 0 },
  }),
)

const extraCheatsheets = ref<CheatsheetListItem[]>([])
const cheatsheets = computed(() => [
  ...(firstCheatsheetPage.value ?? []),
  ...extraCheatsheets.value,
])
const hasMoreCheatsheets = ref((firstCheatsheetPage.value?.length ?? 0) === PAGE_SIZE)
const isLoadingMoreCheatsheets = ref(false)

async function loadMoreCheatsheets() {
  if (isLoadingMoreCheatsheets.value || !hasMoreCheatsheets.value) {
    return
  }

  isLoadingMoreCheatsheets.value = true

  try {
    const page = await requestFetch<CheatsheetListItem[]>("/api/cheatsheets", {
      query: { mine: "1", limit: PAGE_SIZE, offset: cheatsheets.value.length },
    })

    extraCheatsheets.value.push(...page)
    hasMoreCheatsheets.value = page.length === PAGE_SIZE
  } finally {
    isLoadingMoreCheatsheets.value = false
  }
}

const courseCards = computed(() =>
  courses.value.map((course) => ({
    resourceId: course.id,
    resourceType: "course" as const,
    title: course.topic,
    description: course.description,
    isPublic: course.isPublic,
    to: getDynamicLocalePath("courses-courseId-overview", { courseId: course.id }),
    icon: "i-solar-book-2-line-duotone",
  })),
)

const cheatsheetCards = computed(() =>
  cheatsheets.value.map((cheatsheet) => ({
    resourceId: cheatsheet.id,
    resourceType: "cheatsheet" as const,
    title: cheatsheet.title,
    description: cheatsheet.description,
    isPublic: cheatsheet.isPublic,
    to: getDynamicLocalePath("cheatsheets-cheatsheetId", { cheatsheetId: cheatsheet.id }),
    icon: "i-solar-document-text-line-duotone",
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

    <UTabs
      v-model="resourceType"
      class="w-full max-w-md"
      :items="resourceTypeItems"
      :content="false"
    />

    <template v-if="resourceType === 'courses'">
      <UEmpty
        v-if="!courseCards.length"
        icon="i-solar-book-2-line-duotone"
        :title="$t('pages.resources-mine.empty.title')"
        :description="$t('pages.resources-mine.empty.description')"
        class="py-16"
      />
      <UPageGrid v-else>
        <ResourceCard
          v-for="course in courseCards"
          :key="course.resourceId"
          v-bind="course"
          editable
        />
      </UPageGrid>

      <div v-if="hasMoreCourses" class="flex justify-center">
        <UButton variant="outline" :loading="isLoadingMoreCourses" @click="loadMoreCourses">
          {{ $t("common.load_more") }}
        </UButton>
      </div>
    </template>

    <template v-else>
      <UEmpty
        v-if="!cheatsheetCards.length"
        icon="i-solar-document-text-line-duotone"
        :title="$t('pages.resources-mine.empty.cheatsheet_title')"
        :description="$t('pages.resources-mine.empty.cheatsheet_description')"
        class="py-16"
      />
      <UPageGrid v-else>
        <ResourceCard
          v-for="cheatsheet in cheatsheetCards"
          :key="cheatsheet.resourceId"
          v-bind="cheatsheet"
          editable
        />
      </UPageGrid>

      <div v-if="hasMoreCheatsheets" class="flex justify-center">
        <UButton variant="outline" :loading="isLoadingMoreCheatsheets" @click="loadMoreCheatsheets">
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
