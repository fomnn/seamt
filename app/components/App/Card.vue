<script lang="ts" setup>
const { size = 'lg', hoverEffect = false, asElement = 'div', isWithoutBackgroundWhiteOpacity = false } = defineProps<{
  size?: 'sm' | 'lg' | 'lg-with-smaller-rounded'
  hoverEffect?: boolean
  asElement?: 'div' | 'article'
  isWithoutBackgroundWhiteOpacity?: boolean
}>()
</script>

<template>
  <component
    :is="asElement"
    class="relative overflow-hidden border shadow-2xl backdrop-blur"
    :class="[
      {
        'rounded-2xl border-white/5 p-4': size === 'sm',
        'rounded-[32px] border-white/10 p-6': size === 'lg',
        'rounded-2xl border-white/10 p-6': size === 'lg-with-smaller-rounded',
        'group transition hover:-translate-y-1 hover:border-white/20 hover:bg-white/10': hoverEffect,
      },
      [
        isWithoutBackgroundWhiteOpacity ? '' : 'bg-white/5',
      ],
    ]"
  >
    <slot />
  </component>
</template>
