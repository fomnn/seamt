<script setup lang="ts">
import type { NotAnEmptyString } from "~/types/NotAnEmptyString"
import { NuxtLink } from "#components"

const {
  courseId,
  isPublic,
  to,
  editable = false,
  author,
} = defineProps<{
  courseId: string
  title: string
  description: string
  to?: string
  icon?: string
  isPublic?: boolean
  editable?: boolean
  author?: string
}>()

const isOpen = ref(false)
const menuRef = ref(null)

function toggleMenu() {
  isOpen.value = !isOpen.value
}

async function refreshCourses() {
  await refreshNuxtData(["my-courses", "courses"])
}

async function handleUpdateVisibility() {
  isOpen.value = false
  if (!editable) return

  if (isPublic) {
    await $fetch(`/api/courses/${courseId as NotAnEmptyString}/update-to-private`, {
      method: "POST",
    })
  } else {
    await $fetch(`/api/courses/${courseId as NotAnEmptyString}/update-to-public`, {
      method: "POST",
    })
  }

  await refreshNuxtData()
}

async function handleDelete() {
  isOpen.value = false
  if (!editable) return

  await $fetch(`/api/courses/${courseId as NotAnEmptyString}`, {
    method: "DELETE",
  })

  await refreshCourses()
}

onClickOutside(menuRef, () => {
  isOpen.value = false
})
</script>

<template>
  <div
    class="group relative flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-primary-500/50 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
  >
    <div class="relative z-50 flex items-start justify-between">
      <div
        v-if="icon"
        class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400"
      >
        <Icon :name="icon" class="h-6 w-6" />
      </div>

      <!-- Three Dot Menu -->
      <div v-if="editable" ref="menuRef" class="relative">
        <button
          class="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
          @click.stop.prevent="toggleMenu"
        >
          <Icon name="i-lucide-ellipsis-vertical" class="h-5 w-5 text-gray-500" />
        </button>

        <Transition
          enter-active-class="transition duration-100 ease-out"
          enter-from-class="transform scale-95 opacity-0"
          enter-to-class="transform scale-100 opacity-100"
          leave-active-class="transition duration-75 ease-in"
          leave-from-class="transform scale-100 opacity-100"
          leave-to-class="transform scale-95 opacity-0"
        >
          <div
            v-if="isOpen"
            class="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-gray-800 dark:ring-gray-700 z-50"
          >
            <button
              class="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
              @click.stop="handleUpdateVisibility"
            >
              <UIcon :name="isPublic ? 'i-lucide-lock' : 'i-lucide-globe'" class="mr-3 h-4 w-4" />
              {{ isPublic ? "Ubah ke Privat" : "Ubah ke Publik" }}
            </button>
            <button
              class="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-gray-700"
              @click.stop="handleDelete"
            >
              <UIcon name="i-lucide-trash" class="mr-3 h-4 w-4" />
              Hapus
            </button>
          </div>
        </Transition>
      </div>
    </div>

    <div class="flex flex-col z-10 mt-4">
      <component
        :is="to ? NuxtLink : 'h3'"
        :to="to"
        class="text-lg font-semibold text-gray-900 line-clamp-1 dark:text-white"
      >
        {{ title }}
      </component>
      <p class="mt-2 text-sm text-gray-600 line-clamp-3 dark:text-gray-400">
        {{ description }}
      </p>
      <div v-if="author" class="text-xs text-gray-500 dark:text-gray-400 mt-3">
        <Icon name="solar:user-hand-up-linear" /> oleh <span class="font-medium capitalize">{{ author }}</span>
      </div>
    </div>
  </div>
</template>
