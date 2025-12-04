import type { EventHandlerRequest, H3Event } from "h3";
import z from "zod";

const CourseChapterQuizzesParamsSchema = z.object({
	courseId: z.string(),
	chapterId: z.string(),
});

export default defineCachedEventHandler(async (event) => {
	const db = getDb(event);
	const { chapterId } = await getValidatedRouterParams(event, CourseChapterQuizzesParamsSchema.parse);

	const quizzes = await db.query.courseQuizzesTable.findMany({
		where: (quizzesTable, { eq }) => eq(quizzesTable.chapterId, chapterId),
	});

	return quizzes;
}, {
	name: "courseChapterQuizzes",
	getKey: (event: H3Event<EventHandlerRequest>) => {
		const chapterId = getRouterParam(event, "chapterId")!;
		return chapterId;
	},
	maxAge: 60 * 60 * 24 * 30, // 30 days
	swr: false,
});
