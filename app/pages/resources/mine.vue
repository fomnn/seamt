<script lang="ts" setup>
type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")
const localePath = useLocalePath()

const { data: courses } = await useFetch("/api/courses", {
  query: {
    mine: "1",
  },
  key: "my-courses",
})

const coursesGrids = computed(() =>
  courses.value?.map((course) => {
    const to = localePath('courses-courseId-overview')
    return {
      title: course.topic,
      description: course.description,
      to: `/courses/${course.id}/overview`,
      isPublic: course.isPublic,
      courseId: course.id,
    }
  }),
)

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
      <UPageGrid>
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
