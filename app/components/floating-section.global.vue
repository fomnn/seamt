<script lang="ts" setup>
import { vAutoAnimate } from "@formkit/auto-animate"

const { clearAllResources, setAsCompleted, setAsFailed } = useRecentlyQueuedResourcesStore()
const { recentlyQueuedCourses } = storeToRefs(useRecentlyQueuedResourcesStore())
const { loggedIn } = useUserSession()
const toast = useToast()

const { refresh, execute, status } = await useFetch("/api/check-queued-resources", {
  server: false,
  immediate: false,
  query: {
    courseIds: computed(() =>
      recentlyQueuedCourses.value
        .filter((course) => course.status === "loading")
        .map((course) => course.courseId),
    ),
  },
  onResponse: ({ response }) => {
    if (!response.ok || !Array.isArray(response._data)) {
      return
    }

    const queuedResources = response._data
    const queuedResourcesById = new Map(
      queuedResources.map((resource) => [resource.courseId, resource]),
    )

    for (const storedCourse of recentlyQueuedCourses.value.filter(
      (course) => course.status === "loading",
    )) {
      const resource = queuedResourcesById.get(storedCourse.courseId)

      if (resource?.status === "failed") {
        setAsFailed(storedCourse.courseId)
        toast.add({
          title: "Course generation failed",
          description: `The course ${storedCourse.topic} failed to generate: ${resource.errorMessage ?? "please try again."}`,
          color: "error",
        })
      } else if (!resource) {
        setAsCompleted(storedCourse.courseId)
        toast.add({
          title: "Course completed",
          description: `The course ${storedCourse.topic} has been completed`,
          color: "success",
        })
      }
    }
  },
})

// Minimize/expand state
const isMinimized = ref(true)
const showCoursesTexts = refDebounced(
  computed(() => !isMinimized.value),
  200,
)

const queuedCoursesToShow = computed(() => {
  if (isMinimized.value) {
    return []
  }
  return recentlyQueuedCourses.value
})

let intervalId: NodeJS.Timeout | null = null

watch(status, (newStatus, oldStatus) => {
  if (newStatus === "pending" && oldStatus === "idle") {
    intervalId = setInterval(() => {
      refresh()
    }, 5000)
  }
})

watch(
  recentlyQueuedCourses,
  (newRecentlyQueuedCourses) => {
    if (newRecentlyQueuedCourses.length > 0 && status.value === "idle") {
      execute()
    }

    if (newRecentlyQueuedCourses.length === 0) {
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
  if (status.value === "idle" && recentlyQueuedCourses.value.length > 0) {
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
  <div v-if="recentlyQueuedCourses.length > 0" class="fixed bottom-16 right-4 z-50 max-w-sm">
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
      <USeparator v-if="queuedCoursesToShow.length > 0" class="mt-2" />
      <div
        class="text-sm px-1 transition-all duration-300"
        :class="showCoursesTexts ? 'opacity-100' : 'opacity-0'"
      >
        <ul v-auto-animate class="list-disc list-inside">
          <li
            v-for="course in queuedCoursesToShow"
            :key="course.courseId"
            class="px-1 py-0.5 first:mt-2"
          >
            <span>
              {{ course.topic }}
            </span>
            <span v-if="course.status === 'completed'" class="text-green-500"> ✓ </span>
            <span v-else-if="course.status === 'failed'" class="text-red-500"> ✗ </span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style></style>
