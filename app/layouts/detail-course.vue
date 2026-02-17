<script lang="ts" setup></script>

<template>
  <div class="relative min-h-screen overflow-hidden">
    <AppHeader />
    <!-- <SectionDetailCourseTopNavigation /> -->
    <div class="h-[calc(100dvh-var(--ui-header-height))] lg:flex">
      <CourseSubchapterSidebar />
      <div class="px-6 py-6 overflow-y-auto flex-1">
        <slot />
        <AppFooter class="pt-8" />
      </div>
    </div>
  </div>
</template>

<style scoped></style>
