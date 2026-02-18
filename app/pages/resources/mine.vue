<script lang="ts" setup>
import type { PageCardProps } from "@nuxt/ui"

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")

const { data: courses } = await useFetch("/api/courses", {
  query: {
    mine: "1",
  },
})
const { data: cheatsheets } = await useFetch("/api/cheatsheets", {
  lazy: true,
})

const coursesGrids = computed(() =>
  courses.value?.map<PageCardProps>((course) => ({
    title: course.topic,
    description: course.description,
    to: `/courses/${course.id}/overview`,
  })),
)

const cheatsheetsGrids = computed(() =>
  cheatsheets.value?.map<PageCardProps>((cheatsheet) => ({
    title: cheatsheet.title,
    description: cheatsheet.description,
    to: `/cheatsheets/${cheatsheet.id}`,
  })),
)
</script>

<template>
  <UContainer class="space-y-8">
    <UPageHeader
      description="Pelajari topik baru, perkuat dasar skill kamu, dan bagikan pengalaman belajar dengan komunitas global"
      headline="Your Resources"
      title="Materi yang kamu buat"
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
        <UPageCard
          v-for="(course, index) in coursesGrids"
          :key="index"
          icon="solar:book-2-line-duotone"
          spotlight
          variant="subtle"
          v-bind="course"
        >
          <template #title>
            <h3 class="text-xl">
              {{ course.title }}
            </h3>
          </template>
          <template #description>
            <p class="line-clamp-3">
              {{ course.description }}
            </p>
          </template>
        </UPageCard>
      </UPageGrid>
    </template>
    <template v-else>
      <UPageGrid>
        <UPageCard
          v-for="(cheatsheet, index) in cheatsheetsGrids"
          :key="index"
          icon="solar:document-text-line-duotone"
          spotlight
          variant="subtle"
          v-bind="cheatsheet"
        >
          <template #title>
            <h3 class="text-xl">
              {{ cheatsheet.title }}
            </h3>
          </template>
          <template #description>
            <p class="line-clamp-3">
              {{ cheatsheet.description }}
            </p>
          </template>
        </UPageCard>
      </UPageGrid>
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
