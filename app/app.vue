<script setup lang="ts"></script>

<template>
  <div>
    <NuxtLoadingIndicator />
    <UApp>
      <NuxtLayout>
        <NuxtPage :transition="{ name: 'page', mode: 'out-in' }" />
      </NuxtLayout>
      <FloatingSection />
    </UApp>
  </div>
</template>

<style>
.page-enter-active,
.page-leave-active {
  transition: opacity 0.3s;
}
.page-enter,
.page-leave-active {
  opacity: 0;
}
</style>
