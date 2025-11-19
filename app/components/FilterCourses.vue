<script lang="ts" setup>
const searchText = defineModel<string>('searchText', { required: true })
</script>

<template>
  <div class="rounded-3xl relative z-20 border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-center">
      <label class="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 backdrop-blur focus-within:border-white/30">
        <span class="text-slate-300/80">
          <IconSearch />
        </span>
        <input
          v-model="searchText"
          class="w-full border-none bg-transparent text-base text-slate-100 placeholder:text-slate-400 focus:outline-none"
          placeholder="Cari topik… misal: ‘Matematika Dasar’ atau ‘Sejarah Perang Dunia II’"
          type="search"
        >
      </label>
      <!-- <div class="relative">
        <button
          class="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs font-semibold text-slate-100 backdrop-blur transition hover:border-white/20 hover:bg-white/10"
          type="button"
          @click="toggleFilter"
        >
          <IconSort />
          Filter
          <span class="rounded-lg bg-white/10 px-2 py-0.5 text-[11px] text-slate-200">{{ selectedLevelLabel }}</span>
        </button>
        <transition name="fade">
          <div
            v-if="isFilterOpen"
            class="absolute right-0 z-30 mt-2 w-44 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur shadow-2xl"
          >
            <ul class="py-1 text-sm text-slate-200">
              <li v-for="option in levelOptions" :key="option.value">
                <button
                  class="flex w-full items-center justify-between px-4 py-2 text-left transition hover:bg-white/10"
                  :class="{ 'bg-white/10 font-semibold text-white': option.value === selectedLevel }"
                  type="button"
                  @click="applyFilter(option.value)"
                >
                  <span>{{ option.label }}</span>
                  <span v-if="option.value === selectedLevel" class="text-[11px] text-slate-300">Dipilih</span>
                </button>
              </li>
            </ul>
          </div>
        </transition>
      </div> -->
    </div>
  </div>
</template>
