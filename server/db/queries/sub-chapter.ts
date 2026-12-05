import type { H3Event } from "h3"

import { CACHED_FUNCTION_NAMES } from "~~/server/constants/cache"
import { sanitizeGeneratedHtml } from "~~/server/utils/sanitize-html"

export const cachedSubChaptersByChapterId = cachedFunction(
  async (event: H3Event, chapterId: string) => {
    const db = useDatabase(event)

    const subChapters = await db.query.courseSubChaptersTable.findMany({
      where: {
        chapterId,
      },
      orderBy: {
        order: "asc",
      },
    })

    // Sanitize before caching so legacy rows generated before the sanitizer
    // existed are also stored in a safe form.
    return subChapters.map((subChapter) => ({
      ...subChapter,
      content: sanitizeGeneratedHtml(subChapter.content),
    }))
  },
  {
    name: CACHED_FUNCTION_NAMES.COURSE_CHAPTER_SUBCHAPTERS,
    getKey: (_event: H3Event, chapterId: string) => chapterId,
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
