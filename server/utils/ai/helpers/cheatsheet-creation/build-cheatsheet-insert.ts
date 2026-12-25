import type { InsertCheatsheet } from "~~/server/db/schema"

export function buildCheatsheetInsert({
  cheatsheetId,
  userId,
  cheatsheet,
  sourceCourseId,
}: {
  cheatsheetId: string
  userId: string
  cheatsheet: { title: string; description: string }
  sourceCourseId?: string
}): InsertCheatsheet {
  return {
    id: cheatsheetId,
    title: cheatsheet.title,
    description: cheatsheet.description,
    userId,
    sourceCourseId,
  }
}
