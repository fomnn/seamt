import type { H3Event } from "h3";
import z from "zod";

const CourseChaptersParamsSchema = z.object({
	courseId: z.string(),
});

const cachedCourseChapters = defineCachedFunction(async (event: H3Event, courseId: string) => {
	const db = getDb(event);

	const chapters = await db.query.courseChaptersTable.findMany({
		where: (chaptersTable, { eq }) => eq(chaptersTable.courseId, courseId),
	});

	return chapters;
}, {
	maxAge: 60 * 60 * 24 * 30, // 30 days
	name: "courseChapters",
	getKey: (_event: H3Event, courseId: string) => courseId,
});

export default defineEventHandler(async (event) => {
	const { courseId } = await getValidatedRouterParams(event, CourseChaptersParamsSchema.parse);

	return cachedCourseChapters(event, courseId);
});
