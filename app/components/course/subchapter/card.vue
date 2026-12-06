<script lang="ts" setup>
const { content, title } = defineProps<{
  id: string
  title: string
  chapterId: string
  content: string
}>()
</script>

<template>
  <article class="py-8 border-b border-muted">
    <h2 class="text-xl font-semibold mb-4">
      {{ title }}
    </h2>
    <div class="content-container" v-html="content" />
  </article>
</template>
