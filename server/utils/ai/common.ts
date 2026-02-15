import type { ModelMessage } from "ai"

import { createDeepSeek } from "@ai-sdk/deepseek"
import { AISDKError, generateText, Output } from "ai"
import { DrizzleError, DrizzleQueryError } from "drizzle-orm"
import { z } from "zod"

export type GenerateAiResult<T extends z.ZodObject | z.ZodArray = z.ZodObject | z.ZodArray> = [
  z.infer<T>,
  ModelMessage[],
]

const runtimeConfig = useRuntimeConfig()

const deepseek = createDeepSeek({ apiKey: runtimeConfig.deepseekApiKey })

export async function generateAI<T extends z.ZodObject | z.ZodArray>({
  objectSchema,
  userMessage,
  systemMessage,
  previousMessages,
  label,
}: {
  objectSchema: T
  userMessage: string
  systemMessage: string
  previousMessages?: ModelMessage[]
  label?: string
}): Promise<GenerateAiResult<T>> {
  const messages: ModelMessage[] = [
    ...(previousMessages ?? []),
    {
      role: "system",
      content: systemMessage,
    },
    {
      role: "user",
      content: userMessage,
    },
  ]

  const outputSchema =
    objectSchema instanceof z.ZodObject
      ? Output.object({ schema: objectSchema })
      : objectSchema instanceof z.ZodArray
        ? Output.array({ element: objectSchema.unwrap() })
        : undefined

  const { output } = await generateText({
    model: deepseek("deepseek-chat"),
    temperature: 0.7,
    maxOutputTokens: 8000,
    messages,
    output: outputSchema,
  })

  const validatedOutput = objectSchema.parse(output)

  if (label) {
    logger.success(`Generated ${label} for ${userMessage}`)
  }

  return [validatedOutput, messages] as [z.infer<typeof objectSchema>, ModelMessage[]]
}

export function handleGenerationProcessingError(error: unknown) {
  // retry if error is AISDKError or unknown error, if the error is DrizzleQueryError, do not retry
  if (error instanceof AISDKError) {
    console.log("AI SDK Error", {
      message: error.message,
      name: error.name,
      stack: error.stack,
      cause: error.cause,
    })
    throw error
  } else if (error instanceof DrizzleQueryError) {
    console.log("Drizzle Query Error", {
      message: error.message,
      name: error.name,
      stack: error.stack,
      query: error.query,
      params: error.params,
      cause: error.cause,
    })
  } else if (error instanceof DrizzleError) {
    console.log("Drizzle Error", {
      message: error.message,
      name: error.name,
      stack: error.stack,
    })
  } else {
    console.error("Unknown error", error)
    throw error
  }
}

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
