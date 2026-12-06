import { defineStore } from "pinia"

type QueuedResourceType = "course" | "cheatsheet"
type QueuedResourceStatus = "loading" | "completed" | "failed"

type QueuedResource = {
  type: QueuedResourceType
  id: string
  topic: string
  status: QueuedResourceStatus
  timeout?: ReturnType<typeof setTimeout>
}

export const useRecentlyQueuedResourcesStore = defineStore("RecentlyQueuedResources", () => {
  const recentlyQueuedResourcesState = ref<QueuedResource[]>([])

  const recentlyQueuedResources = computed(() => readonly(recentlyQueuedResourcesState.value))

  function resourceKey(type: QueuedResourceType, id: string) {
    return `${type}:${id}`
  }

  function findResource(type: QueuedResourceType, id: string) {
    const key = resourceKey(type, id)
    return recentlyQueuedResourcesState.value.find(
      (item) => resourceKey(item.type, item.id) === key,
    )
  }

  function clearResourceTimeout(resource: QueuedResource) {
    if (resource.timeout) {
      clearTimeout(resource.timeout)
      resource.timeout = undefined
    }
  }

  function scheduleRemoval(type: QueuedResourceType, id: string) {
    const resource = findResource(type, id)

    if (!resource) {
      return
    }

    resource.timeout = setTimeout(() => {
      const key = resourceKey(type, id)
      const currentIndex = recentlyQueuedResourcesState.value.findIndex(
        (item) => resourceKey(item.type, item.id) === key,
      )

      if (currentIndex !== -1) {
        recentlyQueuedResourcesState.value.splice(currentIndex, 1)
      }
    }, 10_000)
  }

  function addResource(resource: { type: QueuedResourceType; id: string; topic: string }) {
    const existingResource = findResource(resource.type, resource.id)

    if (existingResource) {
      clearResourceTimeout(existingResource)
      existingResource.topic = resource.topic
      existingResource.status = "loading"
      return
    }

    recentlyQueuedResourcesState.value.push({
      type: resource.type,
      id: resource.id,
      topic: resource.topic,
      status: "loading",
    })
  }

  function setAsCompleted(type: QueuedResourceType, id: string) {
    const resource = findResource(type, id)

    if (!resource) {
      return
    }

    clearResourceTimeout(resource)
    resource.status = "completed"
    scheduleRemoval(type, id)
  }

  function setAsFailed(type: QueuedResourceType, id: string) {
    const resource = findResource(type, id)

    if (!resource) {
      return
    }

    clearResourceTimeout(resource)
    resource.status = "failed"
    scheduleRemoval(type, id)
  }

  function clearAllResources() {
    recentlyQueuedResourcesState.value.forEach((resource) => {
      if (resource.timeout) {
        clearTimeout(resource.timeout)
      }
    })

    recentlyQueuedResourcesState.value = []
  }

  return {
    recentlyQueuedResources,
    addResource,
    clearAllResources,
    setAsCompleted,
    setAsFailed,
  }
})
