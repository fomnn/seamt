import type { ModelMessage } from "ai"

import { MAX_SUBCHAPTER_HISTORY_FOR_PROMPT } from "~~/server/constants/resource-creation"

import type { GeneratedSubChapter } from "../../types"

import { normalizeHtmlContent, normalizeText } from ".."

function registerSubChapterSignatures({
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

export function finalizeSuccessfulGeneration({
  unique,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
  messages,
}: {
  unique: GeneratedSubChapter[]
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
  previousTitlesHistory: string[]
  messages: ModelMessage[]
}) {
  registerSubChapterSignatures({
    acceptedSubChapters: unique,
    seenTitleSet,
    seenContentSet,
    previousTitlesHistory,
  })

  return [unique, messages] as [GeneratedSubChapter[], ModelMessage[]]
}
