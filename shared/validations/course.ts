import * as v from "valibot"

const courseFields = {
  topic: v.pipe(v.string(), v.minLength(3), v.maxLength(100)),
  description: v.pipe(v.string(), v.minLength(3), v.maxLength(1000)),
  isPublic: v.boolean(),
}

export const CreateCourseSchema = v.object(courseFields)

export const UpdateCourseSchema = v.object(courseFields)
