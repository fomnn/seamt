import * as z from "zod"

export const GenerateCourseDescriptionOutputSchema = z.object({
  description: z.string().describe("The course description"),
})

export const GenerateChapterListOutputSchema = z.array(
  z.object({
    order: z.number().describe("The order of the subject"),
    subject: z.string().describe("The subject name"),
  }),
)

export const GenerateChapterDescriptionOutputSchema = z.object({
  title: z.string().describe("The chapter title"),
  description: z.string().describe("The chapter description"),
})

export const GenerateChapterContentsOutputSchema = z.array(
  z.object({
    title: z.string().describe("The content section title"),
    content: z
      .string()
      .describe(
        "The detailed content explanation in HTML format. Must be valid HTML using tags like <p>, <ul>, <ol>, <li>, <strong>, <em>, etc. Do NOT use JSON, markdown, or plain text.",
      ),
  }),
)

export const GenerateChapterQuizzesOutputSchema = z.array(
  z.object({
    question: z.string().describe("The quiz question"),
    options: z.array(z.string()).describe("The quiz options"),
    answer: z.string().describe("The right answer"),
    explanation: z.string().describe("The explanation for the right answer"),
  }),
)
