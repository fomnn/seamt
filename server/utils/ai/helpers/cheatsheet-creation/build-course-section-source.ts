import {
  MAX_CHEATSHEET_SOURCE_CHARS_PER_SECTION,
  MAX_CHEATSHEET_SOURCE_CHARS_PER_SUBCHAPTER,
} from "~~/server/constants/resource-creation"

function truncate(value: string, maxLength: number) {
  return value.length > maxLength ? `${value.slice(0, maxLength)}…` : value
}

/**
 * Build a bounded source block for one cheatsheet section. Subchapter content is
 * already sanitized HTML; keeping it as HTML preserves code blocks and structure
 * for the model. The character caps keep a long chapter inside the prompt budget.
 */
export function buildCourseSectionSource({
  chapter,
  subChapters,
}: {
  chapter: { title: string; description: string }
  subChapters: Array<{ title: string; content: string }>
}) {
  const parts = [`Chapter: ${chapter.title}`, `Chapter description: ${chapter.description}`]
  let totalLength = parts.join("\n\n").length

  for (const subChapter of subChapters) {
    const content = truncate(subChapter.content, MAX_CHEATSHEET_SOURCE_CHARS_PER_SUBCHAPTER)
    const block = `## ${subChapter.title}\n${content}`

    if (totalLength + block.length > MAX_CHEATSHEET_SOURCE_CHARS_PER_SECTION) {
      break
    }

    parts.push(block)
    totalLength += block.length + 2
  }

  return parts.join("\n\n")
}
