import { MIN_SUBCHAPTERS_PER_CHAPTER } from "~~/server/constants/resource-creation"

import type { GeneratedSubChapter } from "../../types"

export function isGenerationSucceeded(
  unique: GeneratedSubChapter[],
  duplicates: GeneratedSubChapter[],
) {
  return unique.length >= MIN_SUBCHAPTERS_PER_CHAPTER && duplicates.length === 0
}
