import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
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
  db,
  visibility,
}: {
  cheatsheetId: string
  userId: string
  data: GeneratedCheatsheet
  db: Database
  visibility: "public" | "private"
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
  await db.insert(cheatsheetsTable).values({
    ...cheatsheetDataToInsert,
    isPublic: visibility === "public",
  })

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
