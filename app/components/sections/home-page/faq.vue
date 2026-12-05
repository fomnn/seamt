<script setup lang="ts">
import { animate } from "animejs"

const sectionRef = useTemplateRef("section")
const targetIsVisible = useElementVisibility(sectionRef, { threshold: 0.15 })

watch(
  targetIsVisible,
  (isVisible) => {
    if (isVisible) {
      animate(".faq-item", {
        opacity: [0, 1],
        translateY: [24, 0],
        duration: 600,
        delay: (_, i) => (i ?? 0) * 100,
        ease: "outQuad",
      })
    }
  },
  { once: true },
)

const items = computed(() => {
  const raw = useI18n().tm("pages.home.faq.items") as Array<{
    label: unknown
    content: unknown
  }>
  return raw.map((item) => ({
    label: useI18n().rt(item.label as string),
    content: useI18n().rt(item.content as string),
  }))
})
</script>

<template>
  <section ref="section" class="space-y-12">
    <div class="flex flex-col gap-3 text-center">
      <h2 class="text-3xl font-semibold sm:text-4xl">
        {{ $t("pages.home.faq.title") }}
      </h2>
      <p class="text-sm text-muted sm:text-base mx-auto max-w-xl">
        {{ $t("pages.home.faq.description") }}
      </p>
    </div>

    <div class="mx-auto max-w-2xl space-y-3">
      <div v-for="(item, i) in items" :key="i" class="faq-item opacity-0">
        <UAccordion
          :items="[{ label: item.label, content: item.content }]"
          :ui="{
            item: 'border border-muted/60 rounded-xl px-5',
          }"
        />
      </div>
    </div>
  </section>
</template>
