import type { InsertCheatsheetSectionEntry } from "~~/server/db/schema"

export function collectSectionEntriesInserts({
  section,
  sectionId,
}: {
  section: {
    title: string
    description: string
    order: number
    entries: Array<{
      order: number
      title: string
      content: string
    }>
  }
  sectionId: string
}): InsertCheatsheetSectionEntry[] {
  if (!section.entries || !Array.isArray(section.entries)) {
    console.error(`Section ${section.order} has no entries or invalid entries format`)
    throw createError({
      statusCode: 400,
      message: `Section ${section.order} has no entries or invalid entries format`,
    })
  }

  return section.entries.reduce<InsertCheatsheetSectionEntry[]>((acc, entry) => {
    if (!entry.title || !entry.content) {
      console.error(`Entry ${entry.order} in section ${section.order} is missing title or content`)
      return acc
    }

    acc.push({
      id: crypto.randomUUID(),
      sectionId,
      order: entry.order,
      title: entry.title,
      content: entry.content,
    })

    return acc
  }, [])
}
