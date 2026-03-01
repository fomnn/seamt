import type { H3Event } from "h3"

export const cachedSubChaptersByChapterId = cachedFunction(
  async (event: H3Event, chapterId: string) => {
    const db = useDatabase(event)

    const subChapters = await db.query.courseSubChaptersTable.findMany({
      where: {
        chapterId,
      },
    })

    return subChapters
  },
  {
    name: "sub-chapters-by-chapter-id",
    getKey: (_event: H3Event, chapterId: string) => chapterId,
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
