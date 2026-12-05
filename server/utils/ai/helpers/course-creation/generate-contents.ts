import type { GeneratedSubChapter } from "../../types"

export async function generateChapterQuizzes({
  subChapters,
}: {
  subChapters: GeneratedSubChapter[]
}) {
  return await generateAI({
    objectSchema: GenerateChapterQuizzesOutputSchema,
    systemMessage: generateChapterQuizzesPrompt,
    userMessage: subChapters.map((subChapter) => `title: ${subChapter.title}`).join(", "),
    label: "chapter quizzes",
  })
}

export async function generateSubChapter({
  userMessage,
  systemMessage,
  attempt,
}: {
  userMessage: string
  systemMessage: string
  attempt: number
}) {
  const subChaptersResult = await generateAI({
    objectSchema: GenerateChapterContentsOutputSchema,
    userMessage,
    systemMessage,
    label: attempt === 0 ? "chapter contents" : `chapter contents retry ${attempt}`,
  })

  return subChaptersResult
}

export async function generateCourseMetadata(topic: string) {
  const courseDescriptionResult = await generateAI({
    objectSchema: GenerateCourseDescriptionOutputSchema,
    userMessage: topic,
    systemMessage: generateCourseDescriptionPrompt,
    label: "course description",
  })

  const chapterTitlesResult = await generateAI({
    objectSchema: GenerateChapterListOutputSchema,
    userMessage: topic,
    systemMessage: generateChapterListPrompt,
    label: "chapter list",
  })

  if (!chapterTitlesResult[0] || chapterTitlesResult[0].length === 0) {
    throw createError({ statusCode: 400, message: "Failed to generate chapter list" })
  }

  return {
    description: courseDescriptionResult[0].description,
    chapterTitles: chapterTitlesResult[0],
  }
}

export async function generateChapterDescription({ chapterTitle }: { chapterTitle: string }) {
  return await generateAI({
    objectSchema: GenerateChapterDescriptionOutputSchema,
    userMessage: chapterTitle,
    systemMessage: generateChapterDescriptionPrompt,
    label: "chapter description",
  })
}
