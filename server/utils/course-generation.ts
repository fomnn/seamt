import type { QueueMessage } from '../types/queue'

/**
 * The courseId needed to track the course generation
 */
export async function addTopicToGenerateCourseQueue(topic: string, courseId: string, userId: string) {
  const event = useEvent()

  const message: QueueMessage = {
    type: 'generate_course',
    topic,
    courseId,
    userId,
  }

  await event.context.cloudflare.env.QUEUE.send(message, { contentType: 'json' })
}
