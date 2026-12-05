import * as v from "valibot"

export const GenerateCourseDescriptionOutputSchema = v.object({
  description: v.pipe(v.string(), v.description("The course description")),
})

export const GenerateChapterListOutputSchema = v.array(
  v.object({
    order: v.pipe(v.number(), v.description("The order of the subject")),
    subject: v.pipe(v.string(), v.description("The subject name")),
  }),
)

export const GenerateChapterDescriptionOutputSchema = v.object({
  title: v.pipe(v.string(), v.description("The chapter title")),
  description: v.pipe(v.string(), v.description("The chapter description")),
})

export const GenerateChapterContentsOutputSchema = v.array(
  v.object({
    title: v.pipe(v.string(), v.description("The content section title")),
    content: v.pipe(
      v.string(),
      v.description(
        "The detailed content explanation in HTML format. Must be valid HTML using tags like <p>, <ul>, <ol>, <li>, <strong>, <em>, etc. Do NOT use JSON, markdown, or plain text.",
      ),
    ),
  }),
)

export const GenerateChapterQuizzesOutputSchema = v.array(
  v.object({
    question: v.pipe(v.string(), v.description("The quiz question")),
    options: v.pipe(v.array(v.string()), v.description("The quiz options")),
    answer: v.pipe(v.string(), v.description("The right answer")),
    explanation: v.pipe(v.string(), v.description("The explanation for the right answer")),
  }),
)
