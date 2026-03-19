import { defineStore } from "pinia"

export const useRecentlyQueuedResourcesStore = defineStore("RecentlyQueuedResources", () => {
  const _recentlyQueuedCourses = ref<
    {
      courseId: string
      topic: string
      status: "loading" | "completed"
      timeout?: NodeJS.Timeout
    }[]
  >([])

  const recentlyQueuedCourses = computed(() => readonly(_recentlyQueuedCourses.value))

  function addResource(courseId: string, topic: string) {
    console.log("Adding resource:", { courseId, topic })
    _recentlyQueuedCourses.value.push({ courseId, topic, status: "loading" })
  }

  function setAsCompleted(courseId: string) {
    const index = _recentlyQueuedCourses.value.findIndex(
      (resource) => resource.courseId === courseId,
    )
    if (index === -1 || !_recentlyQueuedCourses.value[index]) {
      return
    }
    _recentlyQueuedCourses.value[index].status = "completed"

    _recentlyQueuedCourses.value[index].timeout = setTimeout(() => {
      _recentlyQueuedCourses.value.splice(index, 1)
    }, 10_000)
  }

  watch(
    _recentlyQueuedCourses,
    () => {
      console.log("Recently queued courses:", _recentlyQueuedCourses.value)
    },
    { deep: 1 },
  )

  onUnmounted(() => {
    _recentlyQueuedCourses.value.forEach((resource) => {
      if (resource.timeout) {
        clearTimeout(resource.timeout)
      }
    })
  })

  return {
    recentlyQueuedCourses,
    addResource,
    setAsCompleted,
  }
})
