<script lang="ts" setup>
import type { Chapter } from "~/types/Chapter";

defineProps<{
  activeChapterIndex: number;
  totalChapters: number;
  activeChapter: Chapter;
}>();

const emit = defineEmits<{
  goToCurrentChapter: [];
}>();
</script>

<template>
  <aside class="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
    <div class="flex flex-col gap-2">
      <h2 class="text-sm font-semibold text-white">
        Bab Aktif
      </h2>
      <p class="text-xs text-slate-300">
        Kamu sedang mempelajari bab {{ activeChapterIndex + 1 }} dari {{ totalChapters }}.
      </p>
      <div class="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-sm text-amber-100">
        <p class="font-semibold text-white">
          Bab {{ activeChapterIndex + 1 }}: {{ activeChapter.title }}
        </p>
        <p class="mt-2 text-xs text-amber-100">
          {{ activeChapter.description }}
        </p>
        <p class="mt-3 text-xs text-amber-200">
          Estimasi waktu: {{ activeChapter.duration }}
        </p>
        <button
          class="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-white underline-offset-4 transition hover:underline"
          type="button"
          @click="emit('goToCurrentChapter')"
        >
          Lanjutkan belajar
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>

    <div class="space-y-3 text-xs text-slate-300">
      <p class="font-semibold text-white">
        Tips belajar
      </p>
      <ul class="space-y-2">
        <li class="flex items-start gap-2">
          <span class="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-300" />
          Fokus pada satu bab per sesi untuk memaksimalkan retensi.
        </li>
        <li class="flex items-start gap-2">
          <span class="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-300" />
          Selalu kerjakan soal setelah membaca ringkasan untuk menguji pemahaman.
        </li>
        <li class="flex items-start gap-2">
          <span class="mt-1 h-1.5 w-1.5 rounded-full bg-indigo-300" />
          Gunakan fitur catatan untuk menyimpan insight penting.
        </li>
      </ul>
    </div>
  </aside>
</template>
