<script lang="ts" setup>
import { vAutoAnimate } from "@formkit/auto-animate"

const { t } = useI18n()
const localePath = useLocalePath()
const { clearAllResources, setAsCompleted, setAsFailed } = useRecentlyQueuedResourcesStore()
const { recentlyQueuedResources } = storeToRefs(useRecentlyQueuedResourcesStore())
const { loggedIn } = useUserSession()
const toast = useToast()

const { refresh, execute, status } = await useFetch("/api/check-queued-resources", {
  server: false,
  immediate: false,
  query: {
    courseIds: computed(() =>
      recentlyQueuedResources.value
        .filter((resource) => resource.status === "loading" && resource.type === "course")
        .map((resource) => resource.id),
    ),
    cheatsheetIds: computed(() =>
      recentlyQueuedResources.value
        .filter((resource) => resource.status === "loading" && resource.type === "cheatsheet")
        .map((resource) => resource.id),
    ),
  },
  onResponse: ({ response }) => {
    if (!response.ok || !Array.isArray(response._data)) {
      return
    }

    const queuedResourcesByKey = new Map(
      response._data.map((resource) => [`${resource.type}:${resource.resourceId}`, resource]),
    )

    for (const storedResource of recentlyQueuedResources.value.filter(
      (resource) => resource.status === "loading",
    )) {
      const resource = queuedResourcesByKey.get(`${storedResource.type}:${storedResource.id}`)

      if (resource?.status === "failed") {
        setAsFailed(storedResource.type, storedResource.id)
        toast.add({
          title: t(
            storedResource.type === "course"
              ? "common.generation.course_failed.title"
              : "common.generation.cheatsheet_failed.title",
          ),
          description: t(
            storedResource.type === "course"
              ? "common.generation.course_failed.description"
              : "common.generation.cheatsheet_failed.description",
            {
              topic: storedResource.topic,
              reason: resource.errorMessage ?? t("common.generation.unknown_reason"),
            },
          ),
          color: "error",
        })
      } else if (!resource) {
        setAsCompleted(storedResource.type, storedResource.id)
        toast.add({
          title: t(
            storedResource.type === "course"
              ? "common.generation.course_completed.title"
              : "common.generation.cheatsheet_completed.title",
          ),
          description: t(
            storedResource.type === "course"
              ? "common.generation.course_completed.description"
              : "common.generation.cheatsheet_completed.description",
            { topic: storedResource.topic },
          ),
          color: "success",
        })
      }
    }
  },
})

// Minimize/expand state
const isMinimized = ref(true)
const showResourcesTexts = refDebounced(
  computed(() => !isMinimized.value),
  200,
)

const queuedResourcesToShow = computed(() => {
  if (isMinimized.value) {
    return []
  }
  return recentlyQueuedResources.value
})

function resourceLink(resource: (typeof recentlyQueuedResources.value)[number]) {
  if (resource.type === "course") {
    return localePath({
      name: "courses-courseId-overview",
      params: { courseId: resource.id },
    })
  }

  return localePath({
    name: "cheatsheets-cheatsheetId",
    params: { cheatsheetId: resource.id },
  })
}

let intervalId: ReturnType<typeof setInterval> | null = null

watch(status, (newStatus, oldStatus) => {
  if (newStatus === "pending" && oldStatus === "idle") {
    intervalId = setInterval(() => {
      refresh()
    }, 5000)
  }
})

watch(
  recentlyQueuedResources,
  (newRecentlyQueuedResources) => {
    if (newRecentlyQueuedResources.length > 0 && status.value === "idle") {
      execute()
    }

    if (newRecentlyQueuedResources.length === 0) {
      if (intervalId) {
        clearInterval(intervalId)
      }
      intervalId = null
    }
  },
  { deep: 1 },
)

watch(loggedIn, (newLoggedIn, oldLoggedIn) => {
  if (!newLoggedIn && oldLoggedIn) {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }

    clearAllResources()
  }
})

onMounted(() => {
  if (status.value === "idle" && recentlyQueuedResources.value.length > 0) {
    execute()
  }
})

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId)
  }
})
</script>

<template>
  <div
    v-if="recentlyQueuedResources.length > 0"
    class="fixed bottom-16 right-4 z-50 max-w-sm print:hidden"
  >
    <div class="bg-default border border-accented py-2 rounded-lg">
      <div class="flex items-center gap-2 px-4">
        <UIcon name="eos-icons:three-dots-loading" />
        <button
          type="button"
          class="flex items-center gap-2 hover:bg-accented rounded px-1 py-0.5"
          @click="isMinimized = !isMinimized"
        >
          <span class="text-sm">{{ $t("common.generating") }}</span>
          <div class="flex items-center justify-center">
            <UIcon name="lucide:chevron-down" :class="{ 'rotate-180': isMinimized }" />
          </div>
        </button>
      </div>
      <USeparator v-if="queuedResourcesToShow.length > 0" class="mt-2" />
      <div
        class="text-sm px-1 transition-all duration-300"
        :class="showResourcesTexts ? 'opacity-100' : 'opacity-0'"
      >
        <ul v-auto-animate class="list-disc list-inside">
          <li
            v-for="resource in queuedResourcesToShow"
            :key="`${resource.type}:${resource.id}`"
            class="px-1 py-0.5 first:mt-2"
          >
            <NuxtLink
              v-if="resource.status === 'completed'"
              class="hover:underline"
              :to="resourceLink(resource)"
            >
              {{ resource.topic }}
            </NuxtLink>
            <span v-else>
              {{ resource.topic }}
            </span>
            <span v-if="resource.status === 'completed'" class="text-green-500"> ✓ </span>
            <span v-else-if="resource.status === 'failed'" class="text-red-500"> ✗ </span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style></style>
