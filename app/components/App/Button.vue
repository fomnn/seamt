<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router'
import { NuxtLink } from '#components'

const { asLink, variant = 'default', withBorder = false } = defineProps<{
  variant?: 'default' | 'link' | 'white' | 'secondary'
  asLink?: true
  to?: RouteLocationRaw
  withBorder?: boolean
}>()
</script>

<template>
  <component
    :is="asLink ? NuxtLink : 'button'"
    class="inline-flex items-center justify-center font-semibold transition"
    :class="{
      'text-sm text-slate-900 hover:bg-slate-200 rounded-full bg-white px-6 py-3': variant === 'default',
      'gap-2 rounded-full border border-white/30 px-6 py-3 text-sm text-white hover:border-white/60': variant === 'link' && withBorder,
      'gap-2 text-xs text-slate-200 hover:text-white': variant === 'link' && !withBorder,
      'flex-1 rounded-full border border-white/20 px-6 py-3 text-sm text-white hover:border-white/40': variant === 'secondary',
    }"
    :to="to"
    :type="!asLink ? 'button' : undefined"
  >
    <slot />
  </component>
</template>
