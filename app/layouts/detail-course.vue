<script lang="ts" setup></script>

<template>
  <div class="relative min-h-screen">
    <AppHeader />
    <!-- <SectionDetailCourseTopNavigation /> -->
    <div class="h-[calc(100dvh-var(--ui-header-height))] flex flex-col lg:flex-row">
      <CourseSubchapterSidebar class="hidden lg:block" />
      <div class="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-6">
        <slot />
        <AppFooter class="pt-8" />
      </div>
    </div>
  </div>
</template>

<style scoped></style>
