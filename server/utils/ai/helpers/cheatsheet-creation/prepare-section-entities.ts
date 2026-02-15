import type { CheatsheetSectionEntryInsert, CheatsheetSectionInsert } from "~~/server/db/schema"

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
  section: CheatsheetSectionInsert
  sectionEntries: CheatsheetSectionEntryInsert[]
} {
  // Validate section data
  if (!section.title || !section.description) {
    console.error(`Section ${section.order} is missing title or description`)
    throw new Error(`Section ${section.order} is missing title or description`)
  }

  const sectionId = crypto.randomUUID()

  const sectionInsert: CheatsheetSectionInsert = {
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
  sections: CheatsheetSectionInsert[]
  sectionEntries: CheatsheetSectionEntryInsert[]
} {
  const sectionInserts: CheatsheetSectionInsert[] = []
  const sectionEntriesInserts: CheatsheetSectionEntryInsert[] = []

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
