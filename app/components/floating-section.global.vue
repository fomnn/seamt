<script lang="ts" setup>
const { data, refresh } = await useFetch("/api/check-queued-resources")

let intervalId: NodeJS.Timeout

onMounted(() => {
  if (import.meta.client) {
    intervalId = setInterval(() => {
      refresh()
    }, 5000)
  }
})

onUnmounted(() => {
  clearInterval(intervalId)
})
</script>

<template>
  <div class="fixed bottom-16 right-10 z-999">
    <!-- <div class="bg-inverted size-10 rounded-full flex items-center justify-center hover:bg-inverted/80">
      <UIcon name="solar:clipboard-list-broken" class="text-inverted text-xl" />
    </div> -->
    <div class="">
      {{ data }}
    </div>
  </div>
</template>

<style></style>
