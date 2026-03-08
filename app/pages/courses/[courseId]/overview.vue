<script lang="ts" setup>
import type { StepperItem } from "@nuxt/ui"
import type { NotAnEmptyString } from "~/types/NotAnEmptyString"

const route = useTypedLocaleRoute("courses-courseId-overview")
const localePath = useLocalePath()

const { data: course, error: courseError } = await useFetch(
  `/api/courses/${route.params.courseId as NotAnEmptyString}`,
)
const { data: chapters } = await useFetch(
  `/api/courses/${route.params.courseId as NotAnEmptyString}/chapters`,
)

if (courseError.value) {
  throw createError(courseError.value)
}

const items = computed(
  () =>
    chapters.value
      ?.sort((a, b) => a.order - b.order)
      .map(
        (chapter) =>
          ({
            title: chapter.title,
            description: chapter.description,
            // icon: "solar:book-2-line-duotone",
            ui: {
              description: "line-clamp-1 text-sm",
            },
            // to: `/courses/${route.params.courseId}/chapters/${chapter.id}`,
            to: getDynamicLocalePath("courses-courseId-chapters-chapterId", {
              courseId: route.params.courseId,
              chapterId: chapter.id,
            }),
          }) satisfies StepperItem,
      ) ?? [],
)

const courseTitle = course.value?.topic
const courseDescription = course.value?.description

useSeoMeta({
  title: "Course Overview | Seamt",
  description:
    "Pelajari topik baru, perkuat dasar skill kamu, dan bagikan pengalaman belajar dengan komunitas global — tanpa perlu akun.",
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer class="space-y-8">
    <UPageHeader :description="courseDescription" headline="Course Overview" :title="courseTitle" />
    <UPageGrid>
      <UPageCard v-for="(card, index) in items" :key="index" v-bind="card" spotlight />
    </UPageGrid>
  </UContainer>
</template>

<style scoped></style>
