import type { H3Event } from "h3";
import z from "zod";

const CourseChapterQuizzesParamsSchema = z.object({
	courseId: z.string(),
	chapterId: z.string(),
});

const cachedCourseChapterQuizzes = defineCachedFunction(async (event: H3Event, chapterId: string) => {
	const db = getDb(event);

	const quizzes = await db.query.courseQuizzesTable.findMany({
		where: (quizzesTable, { eq }) => eq(quizzesTable.chapterId, chapterId),
	});

	return quizzes;
}, {
	maxAge: 60 * 60 * 24 * 30, // 30 days
	name: "courseChapterQuizzes",
	getKey: (_event: H3Event, chapterId: string) => chapterId,
});

export default defineEventHandler(async (event) => {
	const { chapterId } = await getValidatedRouterParams(event, CourseChapterQuizzesParamsSchema.parse);

	return cachedCourseChapterQuizzes(event, chapterId);
});
