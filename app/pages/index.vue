<script lang="ts" setup>
import type { PageCardProps } from "@nuxt/ui"

const { t } = useI18n()

const features: PageCardProps[] = [
  {
    title: t("pages.home.features.items[0].title"),
    description: t("pages.home.features.items[0].description"),
  },
  {
    title: t("pages.home.features.items[1].title"),
    description: t("pages.home.features.items[1].description"),
  },
  {
    title: t("pages.home.features.items[2].title"),
    description: t("pages.home.features.items[2].description"),
  },
]

useSeoMeta({
  title: "Seamt - AI-powered Learning Platform",
  description: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  viewport: "width=device-width, initial-scale=1.0",
  robots: "index, follow",
  ogTitle: "Seamt - AI-powered Learning Platform",
  ogDescription: "Platform pembelajaran modern untuk Kamu yang ingin bergerak cepat.",
  ogImage: "https://seamt.fomnn.org/illustration.png",
})
</script>

<template>
  <div>
    <div class="">
      <SHomePageHero />
      <UContainer class="space-y-16 mt-32">
        <section id="features" class="space-y-12">
          <div class="flex flex-col gap-3 text-center">
            <h2 class="text-3xl font-semibold sm:text-4xl">
              {{ $t("pages.home.features.title") }}
            </h2>
            <p class="text-sm text-slate-400 sm:text-base">
              {{ $t("pages.home.features.description") }}
            </p>
          </div>
          <UPageGrid>
            <UPageCard v-for="(feature, index) in features" :key="index" v-bind="feature" />
          </UPageGrid>
        </section>
      </UContainer>
      <div class="md:px-16">
        <SHomePageCta />
      </div>
    </div>
  </div>
</template>
