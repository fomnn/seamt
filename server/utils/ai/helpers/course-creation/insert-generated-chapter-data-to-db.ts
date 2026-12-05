import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
import {
  courseChaptersTable,
  courseGenerationChaptersTable,
  courseQuizzesTable,
  courseSubChaptersTable,
} from "~~/server/db/schema"
import { sanitizeGeneratedHtml } from "~~/server/utils/sanitize-html"

import type { GeneratedChapter } from "../../course-creation"

import { collectQuizInserts } from "./collect-quiz-inserts"

export async function insertGeneratedChapterDataToDb({
  chapterId,
  courseId,
  chapter,
  db,
}: {
  chapterId: string
  courseId: string
  chapter: GeneratedChapter
  db: Database
}) {
  if (!chapter.title || !chapter.description) {
    throw createError({
      statusCode: 500,
      statusMessage: "Generated chapter is missing a title or description",
      data: { retryable: false },
    })
  }

  const subChapters = chapter.subChapters
    .filter((subChapter) => subChapter.title && subChapter.content)
    .map((subChapter, index) => ({
      chapterId,
      order: index + 1,
      title: subChapter.title,
      content: sanitizeGeneratedHtml(subChapter.content),
    }))

  if (subChapters.length === 0) {
    throw createError({
      statusCode: 500,
      statusMessage: `Chapter "${chapter.title}" has no usable subchapters`,
    })
  }

  const quizzes = collectQuizInserts({ chapter, chapterId })

  // D1 runs the batch as one transaction. Deleting first makes a retry after an
  // interrupted insert idempotent (the delete cascades to subchapters/quizzes).
  await db.batch([
    db.delete(courseChaptersTable).where(eq(courseChaptersTable.id, chapterId)),
    db.insert(courseChaptersTable).values({
      id: chapterId,
      courseId,
      order: chapter.order,
      title: chapter.title,
      description: chapter.description,
    }),
    ...subChapters.map((subChapter) => db.insert(courseSubChaptersTable).values(subChapter)),
    ...quizzes.map((quiz) => db.insert(courseQuizzesTable).values(quiz)),
    db
      .update(courseGenerationChaptersTable)
      .set({ status: "generated", errorMessage: null })
      .where(eq(courseGenerationChaptersTable.id, chapterId)),
  ])
}
