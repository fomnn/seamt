import { defineStore } from "pinia"

export const useRecentlyQueuedResourcesStore = defineStore("RecentlyQueuedResources", () => {
  const _recentlyQueuedCourses = ref<
    {
      courseId: string
      topic: string
      status: "loading" | "completed"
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

    resource.timeout = setTimeout(() => {
      const currentIndex = _recentlyQueuedCourses.value.findIndex(
        (item) => item.courseId === courseId,
      )

      if (currentIndex !== -1) {
        const currentResource = _recentlyQueuedCourses.value[currentIndex]

        if (currentResource?.timeout) {
          clearTimeout(currentResource.timeout)
        }

        _recentlyQueuedCourses.value.splice(currentIndex, 1)
      }
    }, 10_000)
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
  }
})
