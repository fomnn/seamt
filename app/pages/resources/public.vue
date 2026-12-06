<script lang="ts" setup>
type CourseListItem = {
  id: string
  topic: string
  description: string
  user?: { profile?: { name?: string | null } | null } | null
}

type CheatsheetListItem = {
  id: string
  title: string
  description: string
  user?: { profile?: { name?: string | null } | null } | null
}

const PAGE_SIZE = 24
const { t } = useI18n()

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")

const { loggedIn } = useUserSession()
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

const { data: firstCoursePage } = await useAsyncData("public-courses", () =>
  requestFetch<CourseListItem[]>("/api/courses", {
    query: { limit: PAGE_SIZE, offset: 0 },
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
      query: { limit: PAGE_SIZE, offset: courses.value.length },
    })

    extraCourses.value.push(...page)
    hasMoreCourses.value = page.length === PAGE_SIZE
  } finally {
    isLoadingMoreCourses.value = false
  }
}

const { data: firstCheatsheetPage } = await useAsyncData("public-cheatsheets", () =>
  requestFetch<CheatsheetListItem[]>("/api/cheatsheets", {
    query: { limit: PAGE_SIZE, offset: 0 },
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
      query: { limit: PAGE_SIZE, offset: cheatsheets.value.length },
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
    to: getDynamicLocalePath("courses-courseId-overview", { courseId: course.id }),
    icon: "i-solar-book-2-line-duotone",
    author: course.user?.profile?.name ?? undefined,
  })),
)

const cheatsheetCards = computed(() =>
  cheatsheets.value.map((cheatsheet) => ({
    resourceId: cheatsheet.id,
    resourceType: "cheatsheet" as const,
    title: cheatsheet.title,
    description: cheatsheet.description,
    to: getDynamicLocalePath("cheatsheets-cheatsheetId", { cheatsheetId: cheatsheet.id }),
    icon: "i-solar-document-text-line-duotone",
    author: cheatsheet.user?.profile?.name ?? undefined,
  })),
)

useSeoMeta({
  title: t("pages.resources-public.meta.title"),
  description: t("pages.resources-public.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer class="space-y-8">
    <UPageHeader
      :description="$t('pages.resources-public.header.description')"
      :headline="$t('pages.resources-public.header.headline')"
      :title="$t('pages.resources-public.header.title')"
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
        :title="$t('pages.resources-public.empty.title')"
        :description="$t('pages.resources-public.empty.description')"
        class="py-16"
      />
      <UPageGrid v-else>
        <ResourceCard v-for="course in courseCards" :key="course.resourceId" v-bind="course" />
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
        :title="$t('pages.resources-public.empty.cheatsheet_title')"
        :description="$t('pages.resources-public.empty.cheatsheet_description')"
        class="py-16"
      />
      <UPageGrid v-else>
        <ResourceCard
          v-for="cheatsheet in cheatsheetCards"
          :key="cheatsheet.resourceId"
          v-bind="cheatsheet"
        />
      </UPageGrid>

      <div v-if="hasMoreCheatsheets" class="flex justify-center">
        <UButton variant="outline" :loading="isLoadingMoreCheatsheets" @click="loadMoreCheatsheets">
          {{ $t("common.load_more") }}
        </UButton>
      </div>
    </template>

    <section class="flex flex-col items-center gap-4 text-center">
      <UButton v-if="!loggedIn" :to="$localePath('auth-login')" variant="outline">
        {{ $t("pages.resources-public.cta.signup") }}
        <span aria-hidden="true">→</span>
      </UButton>
      <UButton v-else :to="$localePath('generate')" variant="outline">
        {{ $t("pages.resources-public.cta.create_new") }}
        <span aria-hidden="true">→</span>
      </UButton>
    </section>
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
