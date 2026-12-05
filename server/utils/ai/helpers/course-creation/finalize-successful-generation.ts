import { MAX_SUBCHAPTER_HISTORY_FOR_PROMPT } from "~~/server/constants/resource-creation"

import type { GeneratedSubChapter } from "../../types"

import { normalizeHtmlContent, normalizeText } from ".."

export function finalizeSuccessfulGeneration({
  acceptedSubChapters,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
}: {
  acceptedSubChapters: GeneratedSubChapter[]
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
  previousTitlesHistory: string[]
}) {
  for (const subChapter of acceptedSubChapters) {
    seenTitleSet.add(normalizeText(subChapter.title))
    seenContentSet.add(normalizeHtmlContent(subChapter.content))
    previousTitlesHistory.push(subChapter.title)
  }

  while (previousTitlesHistory.length > MAX_SUBCHAPTER_HISTORY_FOR_PROMPT) {
    previousTitlesHistory.shift()
  }
}
