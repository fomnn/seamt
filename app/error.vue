<script setup lang="ts">
import type { NuxtError } from "#app"

const { error } = defineProps({
  error: Object as () => NuxtError,
})

const handleError = () => clearError({ redirect: "/" })
</script>

<template>
  <div>
    <AppHeader />
    <UMain>
      <h2>{{ error?.status }}</h2>
      <button @click="handleError">Clear errors</button>
    </UMain>
    <AppFooter />
  </div>
</template>
