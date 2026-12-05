import { AISDKError } from "ai"
import { DrizzleError } from "drizzle-orm"
import { H3Error } from "h3"
import * as v from "valibot"

import { MAX_ERROR_MESSAGE_LENGTH } from "../constants/resource-creation"

/**
 * Decide whether the queue should retry the whole message. Validation and
 * database errors are deterministic, and errors explicitly marked
 * `{ retryable: false }` (deadline / attempt cap) would just burn tokens again.
 */
export function isRetryableGenerationError(error: unknown) {
  if (error instanceof H3Error && error.data && typeof error.data === "object") {
    const retryable = (error.data as { retryable?: boolean }).retryable

    if (retryable !== undefined) {
      return retryable
    }
  }

  if (error instanceof AISDKError) {
    return true
  }

  if (error instanceof DrizzleError || error instanceof v.ValiError) {
    return false
  }

  return true
}

export function getGenerationErrorMessage(error: unknown) {
  let message = "Generation failed"

  if (error instanceof H3Error) {
    message = error.statusMessage ?? error.message ?? message
  } else if (error instanceof Error) {
    message = error.message || message
  } else if (typeof error === "string") {
    message = error
  }

  return message.slice(0, MAX_ERROR_MESSAGE_LENGTH)
}
