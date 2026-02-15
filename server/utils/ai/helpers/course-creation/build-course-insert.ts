import type { CourseInsert } from "~~/server/db/schema"

export function buildCourseInsert({
  courseId,
  userId,
  course,
}: {
  courseId: string
  userId: string
  course: { topic: string; description: string }
}): CourseInsert {
  return {
    id: courseId,
    topic: `${course.topic[0]?.toUpperCase() + course.topic.slice(1)}`,
    description: course.description,
    userId,
  }
}
