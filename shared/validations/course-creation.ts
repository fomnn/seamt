import { z } from "zod"

export const GenerationBodySchema = z.object({
  topic: z.string().min(3).max(100),
  type: z.enum(["course", "cheatsheet"]),
  visibility: z.enum(["public", "private"]).default("public"),
})
