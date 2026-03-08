<script lang="ts" setup>
import type { ButtonProps } from "@nuxt/ui"
import { animate, utils, waapi } from "animejs"

const { t } = useI18n()
const localePath = useLocalePath()

const ctaLinks: ButtonProps[] = [
  {
    label: t("pages.home.cta.buttons.try_now"),
    to: localePath("generate"),
    size: "lg",
    color: "primary",
    variant: "solid",
  },
  {
    label: t("pages.home.cta.buttons.explore_public"),
    to: localePath("resources-public"),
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
    class="relative overflow-hidden border border-muted/60 shadow-xl shadow-sky-600/10 sm:rounded-[3rem] my-8 sm:my-12 px-5 py-12 sm:px-16 sm:py-20 lg:px-24 lg:py-24"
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

    <div class="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-16 items-center">
      <!-- Left Content -->
      <div ref="leftRef" class="max-w-2xl">
        <div
          class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-6 sm:mb-8 opacity-0"
        >
          <span class="flex h-2 w-2 rounded-full bg-primary-500"></span>
          {{ $t("pages.home.cta.badge") }} - {{ targetIsVisible }}
        </div>

        <h2
          class="text-3xl sm:text-4xl lg:text-6xl font-bold tracking-tight mb-4 sm:mb-6 opacity-0 leading-tight"
        >
          {{ $t("pages.home.cta.heading") }}
        </h2>

        <p class="text-base sm:text-lg leading-7 sm:leading-8 text-toned mb-8 sm:mb-10 opacity-0">
          {{ $t("pages.home.cta.description") }}
        </p>

        <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 opacity-0">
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
        class="relative h-[280px] sm:h-[320px] lg:h-[400px] flex items-center justify-center lg:justify-end"
      >
        <!-- Floating Stats Card 1 -->
        <div
          id="floating-card-1"
          class="absolute top-4 sm:top-10 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 lg:right-40 bg-accented backdrop-blur-md border border-white/10 p-4 sm:p-6 rounded-xl sm:rounded-2xl w-56 sm:w-64 shadow-2xl opacity-0 transform -rotate-3 sm:-rotate-6 z-20"
        >
          <div class="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div
              class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400"
            >
              <UIcon name="i-lucide-trending-up" class="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div class="text-xl sm:text-2xl font-bold">98%</div>
              <div class="text-xs sm:text-sm text-zinc-400">
                {{ $t("pages.home.cta.stats.pass_rate") }}
              </div>
            </div>
          </div>
          <div class="w-full bg-white/10 rounded-full h-2">
            <div class="bg-primary-500 h-2 rounded-full w-[98%]"></div>
          </div>
        </div>

        <!-- Floating Stats Card 2 -->
        <div
          id="floating-card-2"
          class="absolute bottom-4 sm:bottom-10 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 lg:right-10 bg-accented backdrop-blur-md border border-white/10 p-4 sm:p-6 rounded-xl sm:rounded-2xl w-60 sm:w-72 shadow-2xl opacity-0 transform rotate-2 sm:rotate-3 z-30"
        >
          <div class="flex items-center gap-3 sm:gap-4">
            <div class="flex -space-x-2 sm:-space-x-3">
              <div
                class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-inverted border-2 border-zinc-900"
              ></div>
              <div
                class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-inverted/80 border-2 border-zinc-900"
              ></div>
              <div
                class="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-inverted/60 border-2 border-zinc-900"
              ></div>
            </div>
            <div>
              <div class="text-xs sm:text-sm font-medium">
                {{ $t("pages.home.cta.stats.mentors_active") }}
              </div>
              <div class="text-xs text-zinc-400">
                {{ $t("pages.home.cta.stats.mentors_helping") }}
              </div>
            </div>
          </div>
        </div>

        <!-- Decorative Circle -->
        <div
          id="circle-1"
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-64 sm:h-64 lg:w-80 lg:h-80 border opacity-0 border-inverted rounded-full"
        ></div>
        <div
          id="circle-2"
          class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 sm:w-56 sm:h-56 lg:w-64 lg:h-64 border opacity-0 border-inverted rounded-full"
        ></div>
      </div>
    </div>
  </div>
</template>

<style></style>
