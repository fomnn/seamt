<script lang="ts" setup>

</script>

<template>
  <div class="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-10">
    <NuxtLink class="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 transition hover:text-white" to="/courses">
      <svg
        class="h-4 w-4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M15.75 19.5L8.25 12l7.5-7.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      Kembali ke daftar kursus
    </NuxtLink>
    <NuxtLink class="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40" to="/dashboard">
      Dashboard
      <span aria-hidden="true">→</span>
    </NuxtLink>
  </div>
</template>
