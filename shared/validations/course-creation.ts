import * as v from "valibot"

export const GenerationBodySchema = v.object({
  topic: v.pipe(v.string(), v.minLength(3), v.maxLength(100)),
  type: v.picklist(["course", "cheatsheet"]),
  visibility: v.optional(v.picklist(["public", "private"]), "private"),
})
