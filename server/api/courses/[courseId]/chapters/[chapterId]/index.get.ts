import type { H3Event } from "h3";
import z from "zod";

const CourseChapterParamsSchema = z.object({
	courseId: z.string(),
	chapterId: z.string(),
});

const cachedCourseChapter = defineCachedFunction(async (event: H3Event, chapterId: string) => {
	const db = getDb(event);

	const chapter = await db.query.courseChaptersTable.findFirst({
		where: (chapters, { eq }) => eq(chapters.id, chapterId),
	});

	return chapter;
}, {
	maxAge: 60 * 60 * 24 * 30, // 30 days
	name: "courseChapter",
	getKey: (_event: H3Event, chapterId: string) => chapterId,
});

export default defineEventHandler(async (event) => {
	const { chapterId } = await getValidatedRouterParams(event, CourseChapterParamsSchema.parse);

	return cachedCourseChapter(event, chapterId);
});
