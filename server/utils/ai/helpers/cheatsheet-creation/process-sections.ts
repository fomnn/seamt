import type { ModelMessage } from "ai"

import type { GeneratedSection } from "../../types"

import { generateSectionEntries } from "./generate-contents"

export async function processSections(
  sectionData: Array<{ title: string; description: string }>,
  previousMessages: ModelMessage[],
): Promise<GeneratedSection[]> {
  const sections: GeneratedSection[] = []

  await sectionData.reduce<Promise<number>>(
    async (previousOrderPromise, section, _index) => {
      const order = await previousOrderPromise

      if (!section) {
        console.error(`Section ${order} is missing`)
        return order + 1
      }

      try {
        const generatedSectionEntriesResult = await generateSectionEntries({
          section,
          previousMessages,
        })

        sections.push({
          order,
          title: section.title,
          description: section.description,
          entries: generatedSectionEntriesResult[0].map((entry, entryIndex) => ({
            order: entryIndex + 1,
            title: entry.title,
            content: entry.content,
          })),
        })
      } catch (error) {
        console.error(`Failed to generate entries for section ${order}: ${section?.title}`, error)
      }

      return order + 1
    },
    // Start with order 1
    Promise.resolve(1),
  )

  return sections
}
