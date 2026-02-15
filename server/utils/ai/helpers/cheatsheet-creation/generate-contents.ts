import type { ModelMessage } from "ai"

import * as prompts from "~~/server/utils/ai/prompts/cheatsheet-creation-prompts"
import * as validations from "~~/server/utils/ai/schemas/cheatsheet-creation-schemas"

import { generateAI } from "../../common"

export async function generateCheatsheetDescription(topic: string) {
  return await generateAI({
    objectSchema: validations.GenerateCheatsheetDescriptionOutputSchema,
    userMessage: topic,
    systemMessage: prompts.generateCheatsheetDescriptionPrompt,
    label: "cheatsheet description",
  })
}

export async function generateCheatsheetSections({
  topic,
  previousMessages,
}: {
  topic: string
  previousMessages: ModelMessage[]
}) {
  return await generateAI({
    objectSchema: validations.GenerateCheatsheetSectionsOutputSchema,
    userMessage: topic,
    systemMessage: prompts.generateCheatsheetSectionsPrompt,
    previousMessages,
    label: "cheatsheet sections",
  })
}

export async function generateSectionEntries({
  section,
  previousMessages,
}: {
  section: { title: string; description: string }
  previousMessages: ModelMessage[]
}) {
  return await generateAI({
    objectSchema: validations.GenerateCheatsheetSectionEntriesOutputSchema,
    systemMessage: prompts.generateCheatsheetSectionEntriesPrompt,
    userMessage: `Title: ${section.title}, Description: ${section.description}`,
    previousMessages,
    label: "section entries",
  })
}
