import type { GeneratedSubChapter } from "../../types"

import { normalizeHtmlContent, normalizeText } from ".."

export function partitionUniqueSubChapters({
  generated,
  seenTitleSet,
  seenContentSet,
}: {
  generated: GeneratedSubChapter[]
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
}) {
  const unique: GeneratedSubChapter[] = []
  const duplicates: GeneratedSubChapter[] = []
  const localTitleSet = new Set<string>()
  const localContentSet = new Set<string>()

  for (const subChapter of generated) {
    const normalizedTitle = normalizeText(subChapter.title)
    const normalizedContent = normalizeHtmlContent(subChapter.content)
    const isDuplicate =
      seenTitleSet.has(normalizedTitle) ||
      seenContentSet.has(normalizedContent) ||
      localTitleSet.has(normalizedTitle) ||
      localContentSet.has(normalizedContent)

    if (isDuplicate) {
      duplicates.push(subChapter)
    } else {
      unique.push(subChapter)
      localTitleSet.add(normalizedTitle)
      localContentSet.add(normalizedContent)
    }
  }

  return { unique, duplicates }
}
