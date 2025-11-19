<script lang="ts" setup>
defineProps<{
  title?: string
  description?: string
}>()

defineSlots<{
  default: () => void
  actions: () => void
}>()
</script>

<template>
  <section class="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-900/30 to-slate-950 p-10 text-center shadow-2xl">
    <div class="flex flex-col items-center gap-6">
      <slot>
        <h3 class="max-w-2xl text-2xl font-semibold text-white sm:text-3xl">
          {{ title }}
        </h3>
        <p class="max-w-2xl text-sm text-slate-300 sm:text-base">
          {{ description }}
        </p>
      </slot>
      <slot name="actions" />
    </div>
  </section>
</template>
