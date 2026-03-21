<script setup lang="ts">
import { animate, stagger } from "animejs"

const sectionRef = useTemplateRef("section")
const targetIsVisible = useElementVisibility(sectionRef, { threshold: 0.2 })

const icons = ["i-lucide-pencil-line", "i-lucide-sparkles", "i-lucide-graduation-cap"]

watch(
  targetIsVisible,
  (isVisible) => {
    if (isVisible) {
      animate(".hiw-step", {
        opacity: [0, 1],
        translateY: [40, 0],
        duration: 700,
        delay: stagger(160),
        ease: "outQuad",
      })

      animate(".hiw-connector", {
        opacity: [0, 1],
        scaleX: [0, 1],
        duration: 600,
        delay: stagger(160, { start: 250 }),
        ease: "outQuad",
      })
    }
  },
  { once: true },
)
</script>

<template>
  <section ref="section" class="space-y-12">
    <div class="flex flex-col gap-3 text-center">
      <h2 class="text-3xl font-semibold sm:text-4xl">
        {{ $t("pages.home.how_it_works.title") }}
      </h2>
      <p class="text-sm text-muted sm:text-base mx-auto max-w-xl">
        {{ $t("pages.home.how_it_works.description") }}
      </p>
    </div>

    <div class="relative grid grid-cols-1 gap-8 md:grid-cols-3">
      <div
        v-for="(step, index) in $tm('pages.home.how_it_works.steps')"
        :key="index"
        class="hiw-step opacity-0 flex flex-col items-center text-center gap-4 px-4"
      >
        <div class="relative">
          <div
            class="w-20 h-20 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center"
          >
            <UIcon :name="icons[index as number]!" class="w-8 h-8 text-primary-400" />
          </div>
          <span
            class="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary-500 text-white text-xs font-bold flex items-center justify-center shadow-lg"
          >
            {{ (index as number) + 1 }}
          </span>
        </div>

        <div class="space-y-2">
          <h3 class="text-lg font-semibold">{{ $rt(step.title) }}</h3>
          <p class="text-sm text-muted leading-relaxed">{{ $rt(step.description) }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
