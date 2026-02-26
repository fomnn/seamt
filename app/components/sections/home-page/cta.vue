<script lang="ts" setup>
import type { ButtonProps } from "@nuxt/ui"
import { animate, createTimeline, utils, waapi } from "animejs"

const ctaLinks: ButtonProps[] = [
  {
    label: "Coba sekarang",
    to: "/generate",
    size: "lg",
    color: "primary",
    variant: "solid",
  },
  {
    label: "Jelajahi materi publik",
    to: "/resources/public",
    color: "neutral",
    variant: "subtle",
    size: "lg",
    trailingIcon: "i-lucide-arrow-right",
  },
]

const ctaRef = useTemplateRef("cta")

const targetIsVisible = useElementVisibility(ctaRef, {
  threshold: 0.55,
})

const leftRef = useTemplateRef("leftRef")
const rightRef = useTemplateRef("rightRef")

watch(
  targetIsVisible,
  async (isVisible) => {
    if (isVisible && leftRef.value && rightRef.value) {
      await new Promise((resolve) => {
        animate(leftRef.value!.children, {
          translateX: [-50, 0],
          opacity: [0, 1],
          duration: 800,
          delay: utils.stagger(150),
          ease: "outQuad",
        })

        animate(rightRef.value!.children, {
          translateY: [50, 0],
          opacity: [0, 1],
          duration: 801,
          complete: resolve,
          delay: utils.stagger(200, { start: 400 }),
          ease: "outElastic(1, .8)",
        })
      })

      waapi.animate("#floating-card-1", {
        translateX: [0, -10, -10, 10, 10, 0],
        translateY: [0, 10, -10, -10, 10, 0],
        rotate: [0, 5, -5, 5, 0],
        ease: "linear",
        duration: 15000,
        loop: true,
        delay: 200,
      })

      waapi.animate("#floating-card-2", {
        translateX: [0, 10, -10, 10, -10, 0],
        translateY: [0, 10, -10, -10, 10, 0],
        rotate: [0, 5, -5, 5, 0],
        ease: "linear",
        duration: 20000,
        loop: true,
        delay: 200,
      })

      animate("#circle-2", {
        width: "20rem",
        height: "20rem",
        opacity: [0, 0.1],
        ease: "linear",
        duration: 3000,
        loop: true,
      })

      animate("#circle-1", {
        width: "24rem",
        height: "24rem",
        opacity: [0.1, 0],
        ease: "linear",
        duration: 3000,
        loop: true,
      })
    }
  },
  { once: true },
)
</script>

<template>
  <div
    ref="cta"
    class="relative overflow-hidden border border-muted/60 shadow-xl shadow-sky-600/10 rounded-[3rem] my-12 text-white px-6 py-20 sm:px-16 sm:py-24 lg:px-24"
  >
    <!-- Abstract Background -->
    <div class="absolute inset-0 opacity-20">
      <div
        class="absolute top-0 -left-1/4 w-1/2 h-full bg-linear-to-r from-indigo-600/60 to-transparent blur-[120px] -skew-x-12"
      ></div>
      <div
        class="absolute bottom-0 -right-1/4 w-1/2 h-full bg-linear-to-l from-pink-500/70 to-transparent blur-[120px] skew-x-12"
      ></div>
    </div>

    <div class="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <!-- Left Content -->
      <div ref="leftRef" class="max-w-2xl">
        <div
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sm font-medium text-white/90 mb-8 opacity-0"
        >
          <span class="flex h-2 w-2 rounded-full bg-primary-500"></span>
          Platform #1 untuk Pembelajaran Aktif - {{ targetIsVisible }}
        </div>

        <h2 class="text-4xl font-bold tracking-tight sm:text-6xl mb-6 opacity-0 leading-tight">
          Siap mengubah cara Anda belajar?
        </h2>

        <p class="text-lg leading-8 text-zinc-400 mb-10 opacity-0">
          Bergabunglah dengan ribuan pelajar dan mentor yang telah membuktikan keefektifan platform
          kami. Mulai sekarang dan rasakan perbedaannya.
        </p>

        <div class="flex flex-col sm:flex-row gap-4 opacity-0">
          <UButton
            v-for="(link, index) in ctaLinks"
            :key="index"
            v-bind="link"
            class="justify-center font-semibold"
          />
        </div>
      </div>

      <!-- Right Visual (Cards) -->
      <div
        ref="rightRef"
        class="relative lg:h-[400px] flex items-center justify-center lg:justify-end"
      >
        <!-- Floating Stats Card 1 -->
        <div
          id="floating-card-1"
          class="absolute top-10 lg:right-40 bg-zinc-900/80 backdrop-blur-md border border-white/10 p-6 rounded-2xl w-64 shadow-2xl opacity-0 transform -rotate-6 z-20"
        >
          <div class="flex items-center gap-4 mb-4">
            <div
              class="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400"
            >
              <UIcon name="i-lucide-trending-up" class="w-6 h-6" />
            </div>
            <div>
              <div class="text-2xl font-bold">98%</div>
              <div class="text-sm text-zinc-400">Tingkat Kelulusan</div>
            </div>
          </div>
          <div class="w-full bg-white/10 rounded-full h-2">
            <div class="bg-primary-500 h-2 rounded-full w-[98%]"></div>
          </div>
        </div>

        <!-- Floating Stats Card 2 -->
        <div
          id="floating-card-2"
          class="absolute bottom-10 lg:right-10 bg-zinc-900/80 backdrop-blur-md border border-white/10 p-6 rounded-2xl w-72 shadow-2xl opacity-0 transform rotate-3 z-30"
        >
          <div class="flex items-center gap-4">
            <div class="flex -space-x-3">
              <div class="w-10 h-10 rounded-full bg-zinc-800 border-2 border-zinc-900"></div>
              <div class="w-10 h-10 rounded-full bg-zinc-700 border-2 border-zinc-900"></div>
              <div class="w-10 h-10 rounded-full bg-zinc-600 border-2 border-zinc-900"></div>
            </div>
            <div>
              <div class="text-sm font-medium">+10k Mentor</div>
              <div class="text-xs text-zinc-400">Aktif membantu</div>
            </div>
          </div>
        </div>

        <!-- Decorative Circle -->
        <div
          id="circle-1"
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 border opacity-0 border-white rounded-full"
        ></div>
        <div
          id="circle-2"
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border opacity-0 border-white rounded-full"
        ></div>
      </div>
    </div>
  </div>
</template>

<style></style>
