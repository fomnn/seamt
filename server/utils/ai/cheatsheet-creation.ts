import type {
  CheatsheetInsert,
  CheatsheetSectionEntryInsert,
  CheatsheetSectionInsert,
} from "~~/server/db/schema"

import { eq } from "drizzle-orm"
import db from "~~/server/db"
import {
  cheatsheetAvailabilityTable,
  cheatsheetSectionEntriesTable,
  cheatsheetSectionsTable,
  cheatsheetsTable,
} from "~~/server/db/schema"
import * as prompts from "~~/server/utils/ai/prompts/cheatsheet-creation-prompts"
import * as validations from "~~/server/utils/ai/schemas/cheatsheet-creation-schemas"

import { generateAI, handleGenerationProcessingError } from "./common"

globalThis.AI_SDK_LOG_WARNINGS = false

export interface CreateCheatsheetInput {
  topic: string
  cheatsheetId: string
  userId: string
}

export async function generateCheatsheet(topic: string) {
  const generatedTitleResult = await generateAI({
    objectSchema: validations.GenerateCheatsheetDescriptionOutputSchema,
    userMessage: topic,
    systemMessage: prompts.generateCheatsheetDescriptionPrompt,
  })

  const generatedSectionsResult = await generateAI({
    objectSchema: validations.GenerateCheatsheetSectionsOutputSchema,
    userMessage: topic,
    systemMessage: prompts.generateCheatsheetSectionsPrompt,
    previousMessages: generatedTitleResult[1],
  })

  // Validate sections
  if (!generatedSectionsResult[0] || generatedSectionsResult[0].length === 0) {
    throw createError({ statusCode: 400, message: "Failed to generate sections list" })
  }

  const sections = []
  for (let i = 0; i < generatedSectionsResult[0].length; i++) {
    const section = generatedSectionsResult[0][i]

    if (!section) {
      console.error(`section ${i + 1} is missing`)
      continue
    }

    const generatedSectionEntriesResult = await generateAI({
      objectSchema: validations.GenerateCheatsheetSectionEntriesOutputSchema,
      systemMessage: prompts.generateCheatsheetSectionEntriesPrompt,
      userMessage: `Title: ${section.title}, Description: ${section.description}`,
      previousMessages: generatedSectionsResult[1],
    })

    sections.push({
      order: i + 1,
      title: section.title,
      description: section.description,
      entries: generatedSectionEntriesResult[0].map((entry, index) => ({
        order: index + 1,
        title: entry.title,
        content: entry.content,
      })),
    })
  }

  return {
    cheatsheet: {
      title: generatedTitleResult[0].title,
      description: generatedTitleResult[0].description,
    },
    sections,
  }
}

async function insertGeneratedCheatsheetDataToDb({
  cheatsheetId,
  userId,
  data,
}: {
  cheatsheetId: string
  userId: string
  data: Awaited<ReturnType<typeof generateCheatsheet>>
}) {
  const { cheatsheet, sections } = data

  const cheatsheetDataToInsert: CheatsheetInsert = {
    id: cheatsheetId,
    title: cheatsheet.title,
    description: cheatsheet.description,
    userId,
  }
  const sectionsDataToInsert: CheatsheetSectionInsert[] = []
  const sectionEntriesDataToInsert: CheatsheetSectionEntryInsert[] = []

  for (const section of sections) {
    // Validate section data
    if (!section.title || !section.description) {
      console.error(`Section ${section.order} is missing title or description`)
      continue
    }

    const sectionId = crypto.randomUUID()
    sectionsDataToInsert.push({
      id: sectionId,
      cheatsheetId,
      order: section.order,
      title: section.title,
      description: section.description,
    })

    if (!section.entries || !Array.isArray(section.entries)) {
      console.error(`Section ${section.order} has no entries or invalid entries format`)
      throw createError({
        statusCode: 400,
        message: `Section ${section.order} has no entries or invalid entries format`,
      })
    }

    for (const entry of section.entries) {
      // Validate entry data
      if (!entry.title || !entry.content) {
        console.error(
          `Entry ${entry.order} in section ${section.order} is missing title or content`,
        )
        continue
      }

      sectionEntriesDataToInsert.push({
        id: crypto.randomUUID(),
        sectionId,
        order: entry.order,
        title: entry.title,
        content: entry.content,
      })
    }
  }

  await db
    .update(cheatsheetAvailabilityTable)
    .set({
      status: "generated",
    })
    .where(eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId))

  await db.insert(cheatsheetsTable).values(cheatsheetDataToInsert)
  for (const sectionData of sectionsDataToInsert) {
    await db.insert(cheatsheetSectionsTable).values(sectionData)
  }
  for (const sectionEntryData of sectionEntriesDataToInsert) {
    await db.insert(cheatsheetSectionEntriesTable).values(sectionEntryData)
  }
}

export async function processCheatsheetCreation({
  topic,
  cheatsheetId,
  userId,
}: CreateCheatsheetInput) {
  try {
    const generatedCheatsheetData = await generateCheatsheet(topic)
    console.log(`Generated ${generatedCheatsheetData.sections.length} sections with entries`)

    if (!generatedCheatsheetData.sections || generatedCheatsheetData.sections.length === 0) {
      throw createError({ statusCode: 500, message: "No sections generated" })
    }

    await insertGeneratedCheatsheetDataToDb({ cheatsheetId, userId, data: generatedCheatsheetData })
  } catch (error) {
    // Update cheatsheet availability status to failed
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
