<script lang="ts" setup>
import type { PageCardProps } from "@nuxt/ui"

const features: PageCardProps[] = [
  {
    title: "AI-Crafted Lessons",
    description:
      "Materi dikurasi otomatis dan diperbarui dengan insight terbaru dari model AI kami.",
  },
  {
    title: "Interactive Practice",
    description: "Latih pemahaman dengan kuis adaptif dan feedback instan yang ramah pemula.",
  },
  {
    title: "Learn Anything",
    description: "Belajar apa saja yang kamu inginkan, kapan saja dan di mana saja.",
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
        <section class="space-y-12">
          <div class="flex flex-col gap-3 text-center">
            <h2 class="text-3xl font-semibold sm:text-4xl">Fitur yang bikin kamu fokus belajar</h2>
            <p class="text-sm text-slate-400 sm:text-base">
              Dirancang untuk kolaborasi lintas disiplin dengan alur kerja yang mulus.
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
