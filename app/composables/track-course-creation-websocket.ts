const { data, send, open, close, status } = useWebSocket('ws://localhost:3000/websocket/track-course-creation', { immediate: false, protocols: ['soap'] })

export function useTrackCourseCreationWebsocket() {
  const toast = useToast()

  const isOpen = computed(() => status.value === 'OPEN')

  function trackCourseCreation(courseId: string) {
    send(courseId)
  }

  function sendNotification(topic: string) {
    toast.add({
      title: 'Course created',
      description: `Course ${topic} has been created`,
      color: 'success',
    })
  }

  watch(data, async () => {
    if (data.value) {
      const { topic } = destr<TrackCourseCreationWebsocketPayload>(data.value)

      sendNotification(topic)

      close()
    }
  })

  return { open, trackCourseCreation, isOpen }
}
