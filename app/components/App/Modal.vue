<script lang="ts" setup>
defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits<{
  clickSelf: []
}>()
</script>

<template>
  <transition name="fade">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/80 px-4"
      @click.self="emit('clickSelf')"
    >
      <slot />
    </div>
  </transition>
</template>
