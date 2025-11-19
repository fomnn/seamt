export default defineEventHandler(async (event) => {
  const db = getDb(event)
  const courses = await db.query.coursesTable.findMany({
    with: {
      chapters: true,
    },
  })

  return courses
})
