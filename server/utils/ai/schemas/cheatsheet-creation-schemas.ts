import { z } from "zod"

export const GenerateCheatsheetDescriptionOutputSchema = z
  .object({
    title: z.string().describe("The cheatsheet title"),
    description: z.string().describe("The cheatsheet content"),
  })
  .describe("The cheatsheet description, contains title and description")

export const GenerateCheatsheetSectionsOutputSchema = z
  .array(
    z.object({
      title: z.string().describe("The section title"),
      description: z.string().describe("The section description"),
    }),
  )
  .describe("The cheatsheet sections, contains title and description")

export const GenerateCheatsheetSectionEntriesOutputSchema = z
  .array(
    z.object({
      title: z.string().describe("The section entry title"),
      content: z.string().describe("The section entry content"),
    }),
  )
  .describe("The cheatsheet section entries, contains title and content")
