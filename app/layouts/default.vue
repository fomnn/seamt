<script lang="ts" setup></script>

<template>
  <div class="bg-slate-950 text-slate-100 overflow-x-hidden h-dvh">
    <AppHeader2 />
    <UMain class="mb-16">
      <slot />
    </UMain>
    <AppFooter />
  </div>
</template>
