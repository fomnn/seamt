import { eq } from "drizzle-orm"
import db from "~~/server/db"
import {
  cheatsheetAvailabilityTable,
  cheatsheetSectionEntriesTable,
  cheatsheetSectionsTable,
  cheatsheetsTable,
} from "~~/server/db/schema"

import type { GeneratedCheatsheet } from "../../types"

import { buildCheatsheetInsert } from "./build-cheatsheet-insert"
import { prepareSectionEntities } from "./prepare-section-entities"

export async function insertGeneratedCheatsheetDataToDb({
  cheatsheetId,
  userId,
  data,
}: {
  cheatsheetId: string
  userId: string
  data: GeneratedCheatsheet
}) {
  const { cheatsheet, sections } = data

  const cheatsheetDataToInsert = buildCheatsheetInsert({
    cheatsheetId,
    userId,
    cheatsheet,
  })

  const sectionEntities = prepareSectionEntities({
    sections,
    cheatsheetId,
  })

  // Update status first to ensure we track the attempt
  await db
    .update(cheatsheetAvailabilityTable)
    .set({
      status: "generated",
    })
    .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId))

  // Insert the cheatsheet
  await db.insert(cheatsheetsTable).values(cheatsheetDataToInsert)

  // Insert all sections in parallel
  await Promise.all(
    sectionEntities.sections.map((sectionData) =>
      db.insert(cheatsheetSectionsTable).values(sectionData),
    ),
  )

  // Insert all section entries in parallel
  await Promise.all(
    sectionEntities.sectionEntries.map((entryData) =>
      db.insert(cheatsheetSectionEntriesTable).values(entryData),
    ),
  )
}
