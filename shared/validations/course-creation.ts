import * as v from "valibot"

const topicSchema = v.pipe(v.string(), v.minLength(3), v.maxLength(100))
const visibilitySchema = v.optional(v.picklist(["public", "private"]), "private")
const sourceCourseIdSchema = v.pipe(v.string(), v.uuid())

export const GenerationBodySchema = v.union([
  v.object({
    type: v.literal("course"),
    topic: topicSchema,
    visibility: visibilitySchema,
  }),
  v.object({
    type: v.literal("cheatsheet"),
    topic: topicSchema,
    visibility: visibilitySchema,
  }),
  v.object({
    type: v.literal("cheatsheet"),
    sourceCourseId: sourceCourseIdSchema,
    visibility: visibilitySchema,
  }),
])
