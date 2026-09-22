import type { ModelMessage } from "ai"

import { createDeepSeek } from "@ai-sdk/deepseek"
import { AISDKError, generateText, Output } from "ai"
import { DrizzleError, DrizzleQueryError } from "drizzle-orm"
import { z } from "zod"

export type GenerateAiResult<T extends z.ZodTypeAny = z.ZodTypeAny> = [z.infer<T>, ModelMessage[]]

const runtimeConfig = useRuntimeConfig()

const deepseek = createDeepSeek({ apiKey: runtimeConfig.deepseekApiKey })

export async function generateAI<T extends z.ZodTypeAny = z.ZodTypeAny>({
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

  const modelOptions = {
    model: deepseek("deepseek-chat"),
    temperature: 0.7,
    maxOutputTokens: 8000,
    messages,
  }

  let validatedOutput: z.infer<T>

  if (objectSchema instanceof z.ZodArray) {
    // DeepSeek only enables `json_object` mode and never enforces the JSON schema,
    // so it returns a bare array (which is what the prompts request). The AI SDK
    // array output expects `{ elements: [...] }` and rejects the bare array, so
    // read the raw text and validate it against the schema ourselves.
    const { text } = await generateText(modelOptions)

    validatedOutput = objectSchema.parse(unwrapArrayOutput(parseJsonResponse(text))) as z.infer<T>
  } else {
    const { output } = await generateText({
      ...modelOptions,
      output: Output.object({ schema: objectSchema }),
    })

    validatedOutput = objectSchema.parse(output) as z.infer<T>
  }

  if (label) {
    console.log(`Generated ${label} for ${userMessage}`)
  }

  return [validatedOutput, messages] as [z.infer<T>, ModelMessage[]]
}

function parseJsonResponse(text: string): unknown {
  const withoutFence = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim()

  try {
    return JSON.parse(withoutFence)
  } catch {
    const start = withoutFence.search(/[[{]/)
    const end = Math.max(withoutFence.lastIndexOf("]"), withoutFence.lastIndexOf("}"))

    if (start === -1 || end === -1) {
      throw createError({
        statusCode: 500,
        statusMessage: "AI response did not contain valid JSON",
      })
    }

    return JSON.parse(withoutFence.slice(start, end + 1))
  }
}

function unwrapArrayOutput(value: unknown): unknown {
  if (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Array.isArray((value as { elements?: unknown }).elements)
  ) {
    return (value as { elements: unknown[] }).elements
  }

  return value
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
