<script lang="ts" setup>
import type { PageCardProps } from "@nuxt/ui"

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")

const { loggedIn } = useUserSession()

const { data: courses } = await useFetch("/api/courses")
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

useSeoMeta({
  title: "Public Resources | Seamt",
  description: "Jelajahi materi gratis yang siap pakai untuk siapa pun.",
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
      description="Pelajari topik baru, perkuat dasar skill kamu, dan bagikan pengalaman belajar dengan komunitas global — tanpa perlu akun."
      headline="Materi Publik"
      title="Jelajahi materi gratis yang siap pakai untuk siapa pun."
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

    <section class="flex flex-col items-center gap-4 text-center">
      <UButton v-if="!loggedIn" to="/auth/signup" variant="outline">
        Butuh Akun? Daftar gratis
        <span aria-hidden="true">→</span>
      </UButton>
      <UButton v-else to="/generate" variant="outline">
        Buat Materi Baru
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
