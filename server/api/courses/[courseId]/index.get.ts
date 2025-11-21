import type { H3Event } from "h3";
import z from "zod";

const DetailCourseParamsSchema = z.object({
	courseId: z.string(),
});

const cachedCourse = defineCachedFunction(async (event: H3Event, courseId: string) => {
	const db = getDb(event);

	const course = await db.query.coursesTable.findFirst({
		where: (coursesTable, { eq }) => eq(coursesTable.id, courseId),
	});

	return course;
}, {
	maxAge: 60 * 60 * 24 * 30, // 30 days
	name: "course",
	getKey: (_event: H3Event, courseId: string) => courseId,
});

export default defineEventHandler(async (event) => {
	const { courseId } = await getValidatedRouterParams(event, DetailCourseParamsSchema.parse);

	const course = await cachedCourse(event, courseId);

	if (!course) {
		throw createError({ statusCode: 404, statusMessage: "Course not found" });
	}

	return course;
});
