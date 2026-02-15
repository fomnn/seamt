export function buildSubChapterUserMessage({
  chapterSubject,
  previousTitles,
  retryInstruction,
}: {
  chapterSubject: string
  previousTitles: string[]
  retryInstruction?: string
}) {
  const sections = [
    `Topik chapter: ${chapterSubject}`,
    retryInstruction ? `Instruksi tambahan: ${retryInstruction}` : undefined,
    previousTitles.length > 0
      ? `Subchapter sebelumnya:\n${previousTitles.map((title) => `- ${title}`).join("\n")}`
      : "Subchapter sebelumnya: (belum ada)",
  ]

  return sections.filter(Boolean).join("\n\n")
}
