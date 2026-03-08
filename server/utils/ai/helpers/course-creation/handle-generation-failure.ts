import { MIN_SUBCHAPTERS_PER_CHAPTER } from "~~/server/constants/resource-creation"

import type { GeneratedSubChapter } from "../../types"

function buildRetryInstruction({
  duplicatesLength,
  duplicateTitles,
  uniqueCount,
}: {
  duplicatesLength: number
  duplicateTitles: string
  uniqueCount: number
}) {
  return [
    duplicatesLength > 0
      ? `Hindari mengulang subchapter berikut karena sudah ada di bab lain: ${duplicateTitles}.`
      : undefined,
    uniqueCount < MIN_SUBCHAPTERS_PER_CHAPTER
      ? `Berikan setidaknya ${MIN_SUBCHAPTERS_PER_CHAPTER} subchapter yang benar-benar berbeda fokusnya.`
      : undefined,
  ]
    .filter(Boolean)
    .join(" ")
}

function formatDuplicateTitles(duplicates: GeneratedSubChapter[]) {
  return duplicates.map((sub) => `"${sub.title}"`).join(", ")
}

function logGenerationIssue({
  chapterTitle,
  attempt,
  duplicatesLength,
  duplicateTitles,
  uniqueCount,
}: {
  chapterTitle: string
  attempt: number
  duplicatesLength: number
  duplicateTitles: string
  uniqueCount: number
}) {
  console.warn(
    `Duplicate or insufficient subchapters detected for chapter "${chapterTitle}" (attempt ${attempt + 1}). ` +
      `${duplicatesLength > 0 ? `Duplicates: ${duplicateTitles}. ` : ""}` +
      `Unique count: ${uniqueCount}. Retrying...`,
  )
}

export function handleGenerationFailure({
  chapterTitle,
  attempt,
  duplicates,
  unique,
}: {
  chapterTitle: string
  attempt: number
  duplicates: GeneratedSubChapter[]
  unique: GeneratedSubChapter[]
}) {
  const duplicateTitles = formatDuplicateTitles(duplicates)
  logGenerationIssue({
    chapterTitle,
    attempt,
    duplicatesLength: duplicates.length,
    duplicateTitles,
    uniqueCount: unique.length,
  })

  return buildRetryInstruction({
    duplicatesLength: duplicates.length,
    duplicateTitles,
    uniqueCount: unique.length,
  })
}
