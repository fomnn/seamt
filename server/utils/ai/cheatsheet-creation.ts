import type { Database } from "~~/server/utils/db"

import { eq } from "drizzle-orm"
import { createError } from "h3"
import { cheatsheetAvailabilityTable } from "~~/server/db/schema"

import type { CreateCheatsheetInput, GeneratedCheatsheet } from "./types"

import { handleGenerationProcessingError } from "./common"
import {
  generateCheatsheetDescription,
  generateCheatsheetSections,
} from "./helpers/cheatsheet-creation/generate-contents"
import { insertGeneratedCheatsheetDataToDb } from "./helpers/cheatsheet-creation/insert-generated-cheatsheet-data-to-db"
import { processSections } from "./helpers/cheatsheet-creation/process-sections"

globalThis.AI_SDK_LOG_WARNINGS = false

export async function generateCheatsheet(topic: string): Promise<GeneratedCheatsheet> {
  const generatedTitleResult = await generateCheatsheetDescription(topic)

  const generatedSectionsResult = await generateCheatsheetSections({
    topic,
    previousMessages: generatedTitleResult[1],
  })

  // Validate sections
  if (!generatedSectionsResult[0] || generatedSectionsResult[0].length === 0) {
    throw createError({ statusCode: 400, message: "Failed to generate sections list" })
  }

  const sections = await processSections(generatedSectionsResult[0], generatedSectionsResult[1])

  return {
    cheatsheet: {
      title: generatedTitleResult[0].title,
      description: generatedTitleResult[0].description,
    },
    sections,
  }
}

export async function processCheatsheetCreation({
  topic,
  cheatsheetId,
  userId,
  visibility,
  db,
}: CreateCheatsheetInput & { db: Database }) {
  try {
    const generatedCheatsheetData = await generateCheatsheet(topic)
    console.log(`Generated ${generatedCheatsheetData.sections.length} sections with entries`)

    if (!generatedCheatsheetData.sections || generatedCheatsheetData.sections.length === 0) {
      throw createError({ statusCode: 500, message: "No sections generated" })
    }

    await insertGeneratedCheatsheetDataToDb({
      cheatsheetId,
      userId,
      data: generatedCheatsheetData,
      db,
      visibility,
    })
    console.log(`Generated cheatsheet with id ${cheatsheetId} and topic ${topic}`)
  } catch (error) {
    try {
      await db
        .update(cheatsheetAvailabilityTable)
        .set({
          status: "failed",
        })
        .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId))
      console.log(`Updated cheatsheet ${cheatsheetId} status to failed`)
    } catch (updateError) {
      console.error("Failed to update cheatsheet availability status", updateError)
    }

    handleGenerationProcessingError(error)
  }
}
