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

export async function generateSectionEntries(userMessage: string) {
  return await generateAI({
    objectSchema: validations.GenerateCheatsheetSectionEntriesOutputSchema,
    systemMessage: prompts.generateCheatsheetSectionEntriesPrompt,
    userMessage,
    label: "section entries",
  })
}

export async function generateCheatsheetDescriptionFromCourse({
  course,
  chapters,
}: {
  course: { topic: string; description: string }
  chapters: Array<{ title: string; description: string }>
}) {
  const userMessage = [
    `Course: ${course.topic}`,
    `Course description: ${course.description}`,
    "Chapters:",
    ...chapters.map((chapter, index) => `${index + 1}. ${chapter.title} — ${chapter.description}`),
  ].join("\n")

  return await generateAI({
    objectSchema: validations.GenerateCheatsheetDescriptionOutputSchema,
    systemMessage: prompts.generateCheatsheetDescriptionFromCoursePrompt,
    userMessage,
    label: "course cheatsheet description",
  })
}

export async function generateSectionEntriesFromCourse({
  course,
  chapter,
  sourceContent,
}: {
  course: { topic: string; description: string }
  chapter: { title: string; description: string }
  sourceContent: string
}) {
  const userMessage = [
    `Course: ${course.topic}`,
    `Course description: ${course.description}`,
    `Chapter: ${chapter.title}`,
    `Chapter description: ${chapter.description}`,
    "Source material:",
    sourceContent,
  ].join("\n\n")

  return await generateAI({
    objectSchema: validations.GenerateCheatsheetSectionEntriesOutputSchema,
    systemMessage: prompts.generateCheatsheetSectionEntriesFromCoursePrompt,
    userMessage,
    label: "course cheatsheet section entries",
  })
}
