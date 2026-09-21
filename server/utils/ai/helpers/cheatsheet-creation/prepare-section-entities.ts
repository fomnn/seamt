import type { InsertCheatsheetSectionEntry, InsertCheatsheetSection } from "~~/server/db/schema"

import { collectSectionEntriesInserts } from "./collect-section-entries-inserts"

function buildSectionEntity({
  section,
  cheatsheetId,
}: {
  section: {
    order: number
    title: string
    description: string
    entries: Array<{
      order: number
      title: string
      content: string
    }>
  }
  cheatsheetId: string
}): {
  section: InsertCheatsheetSection
  sectionEntries: InsertCheatsheetSectionEntry[]
} {
  // Validate section data
  if (!section.title || !section.description) {
    console.error(`Section ${section.order} is missing title or description`)
    throw new Error(`Section ${section.order} is missing title or description`)
  }

  const sectionId = crypto.randomUUID()

  const sectionInsert: InsertCheatsheetSection = {
    id: sectionId,
    cheatsheetId,
    order: section.order,
    title: section.title,
    description: section.description,
  }

  const sectionEntriesInserts = collectSectionEntriesInserts({
    section,
    sectionId,
  })

  return {
    section: sectionInsert,
    sectionEntries: sectionEntriesInserts,
  }
}

export function prepareSectionEntities({
  sections,
  cheatsheetId,
}: {
  sections: Array<{
    order: number
    title: string
    description: string
    entries: Array<{
      order: number
      title: string
      content: string
    }>
  }>
  cheatsheetId: string
}): {
  sections: InsertCheatsheetSection[]
  sectionEntries: InsertCheatsheetSectionEntry[]
} {
  const sectionInserts: InsertCheatsheetSection[] = []
  const sectionEntriesInserts: InsertCheatsheetSectionEntry[] = []

  for (const section of sections) {
    const { section: sectionInsert, sectionEntries } = buildSectionEntity({
      section,
      cheatsheetId,
    })

    sectionInserts.push(sectionInsert)
    sectionEntriesInserts.push(...sectionEntries)
  }

  return {
    sections: sectionInserts,
    sectionEntries: sectionEntriesInserts,
  }
}
