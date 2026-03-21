<script lang="ts" setup>
const { t } = useI18n()

type ResourceType = "courses" | "cheatsheets"

const resourceType = useRouteQuery<ResourceType>("type", "courses")

const { loggedIn } = useUserSession()

const { data: courses } = await useFetch("/api/courses", {
  key: "courses",
})

const coursesGrids = computed(() =>
  courses.value?.map((course) => ({
    title: course.topic,
    description: course.description,
    courseId: course.id,
    to: getDynamicLocalePath("courses-courseId-overview", { courseId: course.id }),
    author: course.user?.profile?.name,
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
        />
      </UPageGrid>
    </template>
    <!-- <template v-else>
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
    </template> -->

    <section class="flex flex-col items-center gap-4 text-center">
      <UButton v-if="!loggedIn" :to="$localePath('auth-signup')" variant="outline">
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
