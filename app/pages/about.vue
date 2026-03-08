<script lang="ts" setup>
const { t } = useI18n()

useSeoMeta({
  title: t("pages.about.meta.title"),
  description: t("pages.about.meta.description"),
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: t("pages.about.meta.description"),
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <UContainer class="space-y-16"> about page </UContainer>
</template>
