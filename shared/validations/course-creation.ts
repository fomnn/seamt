import z from "zod";

export const CreateCourseBodySchema = z.object({
	topic: z.string().min(3).max(100),
});
