import { z } from "zod"

export const CreateCourseSchema = z.object({
  topic: z.string().min(3).max(100),
  description: z.string().min(3).max(1000),
  isPublic: z.boolean(),
})

export const UpdateCourseSchema = CreateCourseSchema.clone()
