import { eq } from "drizzle-orm"
import { courseAvailabilityTable, coursesTable } from "~~/server/db/schema"

export default defineEventHandler(async (event) => {
  const { courseId } = getValidatedRouterParamsByNames(event, "courseId")
  const db = useDatabase(event.context.cloudflare.env.DB)
  const { user } = await requireUserSession(event)

  const course = await db.query.coursesTable.findFirst({
    where: {
      id: courseId,
      userId: user.id,
    },
  })

  if (!course) {
    setResponseStatus(event, 204)
    return null
  }

  const chapters = await db.query.courseChaptersTable.findMany({
    where: { courseId },
    columns: { id: true },
  })

  await db.batch([
    db.delete(coursesTable).where(eq(coursesTable.id, courseId)),
    db.delete(courseAvailabilityTable).where(eq(courseAvailabilityTable.courseId, courseId)),
  ])

  await invalidateCourseCaches(
    courseId,
    chapters.map((chapter) => chapter.id),
  )

  setResponseStatus(event, 204)
})
