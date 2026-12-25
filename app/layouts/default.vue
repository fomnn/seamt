<script lang="ts" setup></script>

<template>
  <div class="overflow-x-hidden">
    <AppHeader />
    <UMain class="mb-16 print:mb-0">
      <slot />
    </UMain>
    <AppFooter />
  </div>
</template>
