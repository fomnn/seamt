import type { CheatsheetInsert } from "~~/server/db/schema"

export function buildCheatsheetInsert({
  cheatsheetId,
  userId,
  cheatsheet,
}: {
  cheatsheetId: string
  userId: string
  cheatsheet: { title: string; description: string }
}): CheatsheetInsert {
  return {
    id: cheatsheetId,
    title: cheatsheet.title,
    description: cheatsheet.description,
    userId,
  }
}
