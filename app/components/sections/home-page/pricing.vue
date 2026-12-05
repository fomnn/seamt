<script setup lang="ts">
import { animate } from "animejs"

const localePath = useLocalePath()

const cardRef = useTemplateRef("card")
const targetIsVisible = useElementVisibility(cardRef, { threshold: 0.3 })

watch(
  targetIsVisible,
  (isVisible) => {
    if (isVisible) {
      animate(cardRef.value!, {
        opacity: [0, 1],
        translateY: [32, 0],
        duration: 700,
        ease: "outQuad",
      })

      animate(".pricing-feature", {
        opacity: [0, 1],
        translateX: [-16, 0],
        duration: 500,
        delay: (_, i) => 300 + (i ?? 0) * 80,
        ease: "outQuad",
      })
    }
  },
  { once: true },
)
</script>

<template>
  <section class="space-y-12">
    <div class="flex flex-col gap-3 text-center">
      <div
        class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-sm font-medium mx-auto text-primary-400"
      >
        <UIcon name="i-lucide-tag" class="w-3.5 h-3.5" />
        {{ $t("pages.home.pricing.badge") }}
      </div>
      <h2 class="text-3xl font-semibold sm:text-4xl">
        {{ $t("pages.home.pricing.title") }}
      </h2>
      <p class="text-sm text-muted sm:text-base mx-auto max-w-xl">
        {{ $t("pages.home.pricing.description") }}
      </p>
    </div>

    <div class="flex justify-center">
      <div
        ref="card"
        class="opacity-0 relative w-full max-w-md rounded-3xl border border-primary-500/30 bg-accented p-8 sm:p-10 shadow-2xl shadow-primary-500/10 overflow-hidden"
      >
        <!-- glow -->
        <div
          class="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-primary-500/15 blur-3xl"
        ></div>
        <div
          class="pointer-events-none absolute -bottom-20 -right-20 w-64 h-64 rounded-full bg-pink-500/10 blur-3xl"
        ></div>

        <div class="relative z-10 flex flex-col gap-6">
          <!-- plan name + price -->
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="flex items-center gap-2 mb-2">
                <p class="text-sm text-muted font-medium">
                  {{ $t("pages.home.pricing.card.name") }}
                </p>
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {{ $t("pages.home.pricing.card.badge") }}
                </span>
              </div>
              <div class="flex items-baseline gap-1">
                <span class="text-5xl font-bold tracking-tight">{{
                  $t("pages.home.pricing.card.price")
                }}</span>
                <span class="text-muted text-sm">/ {{ $t("pages.home.pricing.card.period") }}</span>
              </div>
            </div>
            <div
              class="w-12 h-12 shrink-0 rounded-xl bg-primary-500/20 flex items-center justify-center border border-primary-500/30"
            >
              <UIcon name="i-lucide-sparkles" class="w-6 h-6 text-primary-400" />
            </div>
          </div>

          <div class="h-px bg-border"></div>

          <!-- features -->
          <ul class="space-y-3">
            <li
              v-for="(feature, i) in $tm('pages.home.pricing.card.features')"
              :key="i"
              class="pricing-feature opacity-0 flex items-center gap-3 text-sm"
            >
              <div
                class="shrink-0 w-5 h-5 rounded-full bg-primary-500/20 flex items-center justify-center"
              >
                <UIcon name="i-lucide-check" class="w-3 h-3 text-primary-400" />
              </div>
              <span>{{ $rt(feature) }}</span>
            </li>
          </ul>

          <!-- CTA -->
          <UButton
            :to="localePath('generate')"
            size="lg"
            class="w-full justify-center font-semibold mt-2"
          >
            {{ $t("pages.home.pricing.card.cta") }}
          </UButton>

          <!-- roadmap note -->
          <p class="flex items-start gap-2 text-xs text-muted leading-relaxed">
            <UIcon name="i-lucide-info" class="w-3.5 h-3.5 mt-0.5 shrink-0 text-muted" />
            {{ $t("pages.home.pricing.card.note") }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
