<script lang="ts" setup>
const { t } = useI18n()

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")

const { data: courses } = await useFetch("/api/courses", {
  query: {
    mine: "1",
  },
  key: "my-courses",
})

const coursesGrids = computed(() =>
  courses.value?.map((course) => ({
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
  ogDescription: t("pages.resources-mine.meta.description"),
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

    <!-- <div class="flex items-center gap-2">
      <UButton
        as="label"
        color="secondary"
        :variant="resourceType === 'courses' ? 'solid' : 'outline'"
      >
        <input
          id="resource-type-course"
          v-model="resourceType"
          class="hidden"
          type="radio"
          value="courses"
        />
        Course
      </UButton>
      <UButton
        as="label"
        color="secondary"
        :variant="resourceType === 'cheatsheets' ? 'solid' : 'outline'"
      >
        <input
          id="resource-type-cheatsheet"
          v-model="resourceType"
          class="hidden"
          type="radio"
          value="cheatsheets"
        />
        Cheatsheet
      </UButton>
    </div> -->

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
    </template>
    <!-- <template v-else>
      <UPageGrid>
        <ResourceCard
          v-for="(cheatsheet, index) in cheatsheetsGrids"
          :key="index"
          icon="i-solar-document-text-line-duotone"
          v-bind="cheatsheet"
          @update-visibility="handleUpdateVisibility(cheatsheet)"
          @delete="handleDelete(cheatsheet)"
        />
      </UPageGrid>
    </template> -->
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
