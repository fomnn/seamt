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
  sourceCourseId,
}: {
  cheatsheetId: string
  userId: string
  data: GeneratedCheatsheet
  db: Database
  visibility: "public" | "private"
  sourceCourseId?: string
}) {
  const { cheatsheet, sections } = data

  const cheatsheetDataToInsert = buildCheatsheetInsert({
    cheatsheetId,
    userId,
    cheatsheet,
    sourceCourseId,
  })

  const sectionEntities = prepareSectionEntities({
    sections,
    cheatsheetId,
  })

  // D1 runs the batch as one transaction. Deleting first makes a retry after an
  // interrupted insert idempotent (the delete cascades to sections/entries).
  await db.batch([
    db.delete(cheatsheetsTable).where(eq(cheatsheetsTable.id, cheatsheetId)),
    db.insert(cheatsheetsTable).values({
      ...cheatsheetDataToInsert,
      isPublic: visibility === "public",
    }),
    ...sectionEntities.sections.map((sectionData) =>
      db.insert(cheatsheetSectionsTable).values(sectionData),
    ),
    ...sectionEntities.sectionEntries.map((entryData) =>
      db.insert(cheatsheetSectionEntriesTable).values(entryData),
    ),
    db
      .update(cheatsheetAvailabilityTable)
      .set({ status: "generated", errorMessage: null })
      .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId)),
  ])
}
