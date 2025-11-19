<script lang="ts" setup>
const { position = 'center' } = defineProps<{
  position?: 'left' | 'center' | 'right'
}>()
</script>

<template>
  <div
    class="h-full flex"
    :class="{
      'justify-start': position === 'left',
      'justify-center': position === 'center',
      'justify-end': position === 'right',
    }"
  >
    <div
      class="flex w-fit gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[10px] uppercase tracking-[0.4em] text-slate-200/70"
    >
      <slot />
    </div>
  </div>
</template>
