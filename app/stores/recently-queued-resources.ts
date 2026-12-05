import { defineStore } from "pinia"

type QueuedResourceStatus = "loading" | "completed" | "failed"

export const useRecentlyQueuedResourcesStore = defineStore("RecentlyQueuedResources", () => {
  const _recentlyQueuedCourses = ref<
    {
      courseId: string
      topic: string
      status: QueuedResourceStatus
      timeout?: ReturnType<typeof setTimeout>
    }[]
  >([])

  const recentlyQueuedCourses = computed(() => readonly(_recentlyQueuedCourses.value))

  function clearResourceTimeout(courseId: string) {
    const resource = _recentlyQueuedCourses.value.find((item) => item.courseId === courseId)

    if (resource?.timeout) {
      clearTimeout(resource.timeout)
      resource.timeout = undefined
    }
  }

  function scheduleRemoval(courseId: string) {
    const resource = _recentlyQueuedCourses.value.find((item) => item.courseId === courseId)

    if (!resource) {
      return
    }

    resource.timeout = setTimeout(() => {
      const currentIndex = _recentlyQueuedCourses.value.findIndex(
        (item) => item.courseId === courseId,
      )

      if (currentIndex !== -1) {
        _recentlyQueuedCourses.value.splice(currentIndex, 1)
      }
    }, 10_000)
  }

  function addResource(courseId: string, topic: string) {
    const existingResource = _recentlyQueuedCourses.value.find((item) => item.courseId === courseId)

    if (existingResource) {
      clearResourceTimeout(courseId)
      existingResource.topic = topic
      existingResource.status = "loading"
      return
    }

    _recentlyQueuedCourses.value.push({ courseId, topic, status: "loading" })
  }

  function setAsCompleted(courseId: string) {
    const resource = _recentlyQueuedCourses.value.find((item) => item.courseId === courseId)

    if (!resource) {
      return
    }

    clearResourceTimeout(courseId)
    resource.status = "completed"
    scheduleRemoval(courseId)
  }

  function setAsFailed(courseId: string) {
    const resource = _recentlyQueuedCourses.value.find((item) => item.courseId === courseId)

    if (!resource) {
      return
    }

    clearResourceTimeout(courseId)
    resource.status = "failed"
    scheduleRemoval(courseId)
  }

  function clearAllResources() {
    _recentlyQueuedCourses.value.forEach((resource) => {
      if (resource.timeout) {
        clearTimeout(resource.timeout)
      }
    })

    _recentlyQueuedCourses.value = []
  }

  return {
    recentlyQueuedCourses,
    addResource,
    clearAllResources,
    setAsCompleted,
    setAsFailed,
  }
})
