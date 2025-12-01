import type { H3Event } from "h3";
import z from "zod";

const CourseChapterSubChaptersParamsSchema = z.object({
	courseId: z.string(),
	chapterId: z.string(),
});

const cachedCourseChapterSubChapters = defineCachedFunction(async (event: H3Event, chapterId: string) => {
	const db = getDb(event);

	const subChapters = await db.query.courseSubChaptersTable.findMany({
		where: (subchaptersTable, { eq }) => eq(subchaptersTable.chapterId, chapterId),
	});

	return subChapters;
}, {
	maxAge: 60 * 60 * 24 * 30, // 30 days
	name: "courseChapterSubChapters",
	getKey: (_event: H3Event, chapterId: string) => chapterId,
});

export default defineEventHandler(async (event) => {
	const { chapterId } = await getValidatedRouterParams(event, CourseChapterSubChaptersParamsSchema.parse);

	return cachedCourseChapterSubChapters(event, chapterId);
});
