import type { ModelMessage } from "ai"

import { createDeepSeek } from "@ai-sdk/deepseek"
import { toJsonSchema } from "@valibot/to-json-schema"
import { AISDKError, generateText, jsonSchema, Output } from "ai"
import { DrizzleError, DrizzleQueryError } from "drizzle-orm"
import * as v from "valibot"
import { AI_CALL_TIMEOUT_MS } from "~~/server/constants/resource-creation"
import { isRetryableGenerationError } from "~~/server/utils/generation-error"

export type GenerateAiResult<T extends v.GenericSchema = v.GenericSchema> = [
  v.InferOutput<T>,
  ModelMessage[],
]

let deepseek: ReturnType<typeof createDeepSeek> | undefined

/**
 * Resolve the key lazily. Reading runtime config at module scope freezes it
 * before Cloudflare injects the Worker env, which can leave the client with an
 * empty API key in production.
 */
function getDeepseek() {
  if (!deepseek) {
    const apiKey = process.env.NUXT_DEEPSEEK_API_KEY ?? useRuntimeConfig().deepseekApiKey

    if (!apiKey) {
      throw createError({
        statusCode: 500,
        statusMessage: "NUXT_DEEPSEEK_API_KEY is not configured",
      })
    }

    console.info("DeepSeek client initialized, apiKey present:", Boolean(apiKey))
    deepseek = createDeepSeek({ apiKey })
  }

  return deepseek
}

export async function generateAI<T extends v.GenericSchema = v.GenericSchema>({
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
    model: getDeepseek()("deepseek-chat"),
    temperature: 0.7,
    maxOutputTokens: 8000,
    maxRetries: 1,
    abortSignal: AbortSignal.timeout(AI_CALL_TIMEOUT_MS),
    messages,
  }

  let validatedOutput: v.InferOutput<T>

  if (v.isOfType("array", objectSchema)) {
    // DeepSeek only enables `json_object` mode and never enforces the JSON schema,
    // so it returns a bare array (which is what the prompts request). The AI SDK
    // array output expects `{ elements: [...] }` and rejects the bare array, so
    // read the raw text and validate it against the schema ourselves.
    const { text } = await generateText(modelOptions)

    validatedOutput = parseOutput(objectSchema, unwrapArrayOutput(parseJsonResponse(text)))
  } else {
    // The AI SDK requires a JSON Schema for structured output, which valibot
    // schemas do not provide on their own, so convert it at this boundary.
    const { output } = await generateText({
      ...modelOptions,
      output: Output.object({
        schema: jsonSchema(() => toOutputJsonSchema(objectSchema)),
      }),
    })

    validatedOutput = parseOutput(objectSchema, output)
  }

  if (label) {
    console.log(`Generated ${label} for ${userMessage}`)
  }

  return [validatedOutput, messages] as [v.InferOutput<T>, ModelMessage[]]
}

function parseOutput<T extends v.GenericSchema>(schema: T, value: unknown): v.InferOutput<T> {
  const result = v.safeParse(schema, value)

  if (!result.success) {
    throw new v.ValiError(result.issues)
  }

  return result.output
}

function toOutputJsonSchema<T extends v.GenericSchema>(schema: T): ReturnType<typeof toJsonSchema> {
  // The zod schemas this replaced converted to JSON Schema with
  // `additionalProperties: false` on every object; keep the model prompt identical.
  return addAdditionalProperties(toJsonSchema(schema, { target: "draft-07" })) as ReturnType<
    typeof toJsonSchema
  >
}

function addAdditionalProperties(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => addAdditionalProperties(item))
  }

  if (value !== null && typeof value === "object") {
    const result = Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, addAdditionalProperties(item)]),
    )

    if (result.type === "object" && !("additionalProperties" in result)) {
      result.additionalProperties = false
    }

    return result
  }

  return value
}

function parseJsonResponse(text: string): unknown {
  const withoutFence = text
    .trim()
    .replace(/^```(?:json)?\s*/iu, "")
    .replace(/\s*```$/u, "")
    .trim()

  try {
    return JSON.parse(withoutFence)
  } catch {
    const start = withoutFence.search(/[[{]/u)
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
  if (error instanceof AISDKError) {
    console.log("AI SDK Error", {
      message: error.message,
      name: error.name,
      stack: error.stack,
      cause: error.cause,
    })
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
  } else if (error instanceof v.ValiError) {
    // A malformed AI response is not transient: retrying the whole job would
    // regenerate everything and likely fail the same way. Leave the availability
    // row as failed instead of asking the queue to retry it.
    console.log("AI output validation error", {
      issues: error.issues,
    })
  } else {
    console.error("Unknown error", error)
  }

  if (isRetryableGenerationError(error)) {
    throw error
  }
}
