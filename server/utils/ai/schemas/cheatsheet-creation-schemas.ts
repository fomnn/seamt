import * as v from "valibot"

export const GenerateCheatsheetDescriptionOutputSchema = v.pipe(
  v.object({
    title: v.pipe(v.string(), v.description("The cheatsheet title")),
    description: v.pipe(v.string(), v.description("The cheatsheet content")),
  }),
  v.description("The cheatsheet description, contains title and description"),
)

export const GenerateCheatsheetSectionsOutputSchema = v.pipe(
  v.array(
    v.object({
      title: v.pipe(v.string(), v.description("The section title")),
      description: v.pipe(v.string(), v.description("The section description")),
    }),
  ),
  v.description("The cheatsheet sections, contains title and description"),
)

export const GenerateCheatsheetSectionEntriesOutputSchema = v.pipe(
  v.array(
    v.object({
      title: v.pipe(v.string(), v.description("The section entry title")),
      content: v.pipe(v.string(), v.description("The section entry content")),
    }),
  ),
  v.description("The cheatsheet section entries, contains title and content"),
)
