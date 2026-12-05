import { sql } from "drizzle-orm"

import type { Database } from "./db"

import { chapterProgressTable } from "../db/schema"

export type ChapterProgressAction = "visit" | "complete" | "uncomplete"

export async function upsertChapterProgress({
  db,
  userId,
  courseId,
  chapterId,
  action,
}: {
  db: Database
  userId: string
  courseId: string
  chapterId: string
  action: ChapterProgressAction
}) {
  const now = new Date()
  const nowSeconds = Math.floor(now.getTime() / 1000)

  await db
    .insert(chapterProgressTable)
    .values({
      userId,
      courseId,
      chapterId,
      lastVisitedAt: now,
      completedAt: action === "complete" ? now : null,
    })
    .onConflictDoUpdate({
      target: [
        chapterProgressTable.userId,
        chapterProgressTable.courseId,
        chapterProgressTable.chapterId,
      ],
      set: {
        lastVisitedAt: now,
        ...(action === "complete"
          ? {
              completedAt: sql`coalesce(${chapterProgressTable.completedAt}, ${nowSeconds})`,
            }
          : action === "uncomplete"
            ? { completedAt: null }
            : {}),
      },
    })
}
