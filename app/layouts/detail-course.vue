<script lang="ts" setup>

</script>

<template>
  <div class="relative min-h-screen overflow-hidden">
    <AppHeader />
    <SectionDetailCourseTopNavigation />
    <UMain>
      <slot />
    </UMain>
    <AppFooter />
  </div>
</template>
