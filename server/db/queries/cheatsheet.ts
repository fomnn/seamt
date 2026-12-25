import type { H3Event } from "h3"

import { CACHED_FUNCTION_NAMES } from "~~/server/constants/cache"

export const cachedCheatsheet = cachedFunction(
  async (event: H3Event, cheatsheetId: string) => {
    const db = useDatabase(event)

    return await db.query.cheatsheetsTable.findFirst({
      where: {
        id: cheatsheetId,
      },
      with: {
        sections: {
          orderBy: { order: "asc" },
          with: {
            entries: {
              orderBy: { order: "asc" },
            },
          },
        },
      },
    })
  },
  {
    name: CACHED_FUNCTION_NAMES.CHEATSHEET,
    getKey: (_event: H3Event, cheatsheetId: string) => cheatsheetId,
    validate: (entry) => Boolean(entry.value),
    maxAge: import.meta.dev ? 1 : 60 * 60 * 24 * 30,
  },
)
