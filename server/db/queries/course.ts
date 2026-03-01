import type { H3Event } from "h3"

export const cachedCourse = cachedFunction(
  async (event: H3Event, courseId: string) => {
    const db = useDatabase(event)

    const course = await db.query.coursesTable.findFirst({
      where: {
        id: courseId,
      },
    })

    return course
  },
  {
    name: "course",
    getKey: (_event: H3Event, courseId: string) => courseId,
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
