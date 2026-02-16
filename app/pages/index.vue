<script lang="ts" setup>
import type { ButtonProps, PageCardProps } from "@nuxt/ui"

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
  // {
  //   title: "Progress Tracking",
  //   description: "Pantau perjalanan belajar kamu dengan visualisasi capaian yang intuitif.",
  // },
]

const heroLinks: ButtonProps[] = [
  {
    label: "Coba sekarang",
    to: "/generate",
  },
  {
    label: "Jelajahi materi publik",
    to: "/public-resourses",
    color: "neutral",
    variant: "subtle",
    trailingIcon: "i-lucide-arrow-right",
  },
]

const ctaLinks: ButtonProps[] = [
  {
    label: "Coba sekarang",
    to: "/generate",
  },
  {
    label: "Jelajahi materi publik",
    to: "/public-resourses",
    color: "neutral",
    variant: "subtle",
    trailingIcon: "i-lucide-arrow-right",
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
      <div class="h-dvh overflow-hidden bg-[#A08B bg-default"></div>

      <UContainer class="space-y-16">
        <!-- <UPageHero
          description="Create courses and cheatsheets with AI-powered generator."
          :links="heroLinks"
          title="AI-powered courses and cheatsheets generator for everyone"
        /> -->
        <section class="space-y-12">
          <div class="flex flex-col gap-3 text-center">
            <h2 class="text-3xl font-semibold text-white sm:text-4xl">
              Fitur yang bikin kamu fokus belajar
            </h2>
            <p class="text-sm text-slate-400 sm:text-base">
              Dirancang untuk kolaborasi lintas disiplin dengan alur kerja yang mulus.
            </p>
          </div>
          <UPageGrid>
            <UPageCard v-for="(feature, index) in features" :key="index" v-bind="feature" />
          </UPageGrid>
        </section>
        <UPageCTA
          description="Kolaborasikan mentor, kurasi perjalanan belajar personal, dan otomatisasi evaluasi tanpa ribet."
          :links="ctaLinks"
          title="Bangun pengalaman belajar yang bikin orang terus kembali"
          variant="subtle"
        />
      </UContainer>
    </div>
  </div>
</template>
