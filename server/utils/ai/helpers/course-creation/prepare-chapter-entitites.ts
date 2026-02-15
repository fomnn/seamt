import type {
  CourseChapterInsert,
  CourseQuizInsert,
  CourseSubChapterInsert,
} from "~~/server/db/schema"

import type { GeneratedChapter } from "../../course-creation"

import { collectQuizInserts } from "./collect-quiz-inserts"

function collectSubChapterInserts({
  chapter,
  chapterId,
}: {
  chapter: GeneratedChapter
  chapterId: string
}): CourseSubChapterInsert[] {
  if (!chapter.subChapters || !Array.isArray(chapter.subChapters)) {
    console.warn(`Chapter "${chapter.title}" has no subChapters or invalid subChapters format`)
    throw createError({
      statusCode: 400,
      message: `Chapter "${chapter.title}" has no subChapters or invalid subChapters format`,
    })
  }

  return chapter.subChapters.reduce<CourseSubChapterInsert[]>((acc, subChapter) => {
    if (!subChapter.title || !subChapter.content) {
      console.warn(`Invalid subChapter data in chapter "${chapter.title}"`, subChapter)
      return acc
    }

    acc.push({
      chapterId,
      title: subChapter.title,
      content: subChapter.content,
    })

    return acc
  }, [])
}

function buildChapterEntities({
  chapter,
  courseId,
}: {
  chapter: GeneratedChapter
  courseId: string
}): {
  chapter: CourseChapterInsert
  subChapters: CourseSubChapterInsert[]
  quizzes: CourseQuizInsert[]
} {
  if (!chapter.title || !chapter.description) {
    console.error("Invalid chapter data", chapter)
    throw new Error(`Invalid chapter data: missing title or description`)
  }

  const chapterId = crypto.randomUUID()

  return {
    chapter: {
      id: chapterId,
      courseId,
      description: chapter.description,
      order: chapter.order,
      title: chapter.title,
    },
    subChapters: collectSubChapterInserts({ chapter, chapterId }),
    quizzes: collectQuizInserts({ chapter, chapterId }),
  }
}

export function prepareChapterEntities({
  chapters,
  courseId,
}: {
  chapters: Awaited<ReturnType<typeof generateCourse>>["chapters"]
  courseId: string
}): {
  chapters: Array<CourseChapterInsert>
  subChapters: Array<CourseSubChapterInsert>
  quizzes: Array<CourseQuizInsert>
} {
  const chapterInserts: Array<CourseChapterInsert> = []
  const subChapterInserts: Array<CourseSubChapterInsert> = []
  const quizInserts: Array<CourseQuizInsert> = []

  for (const chapter of chapters) {
    const chapterPayload = buildChapterEntities({ chapter, courseId })
    chapterInserts.push(chapterPayload.chapter)
    subChapterInserts.push(...chapterPayload.subChapters)
    quizInserts.push(...chapterPayload.quizzes)
  }

  return {
    chapters: chapterInserts,
    subChapters: subChapterInserts,
    quizzes: quizInserts,
  }
}
