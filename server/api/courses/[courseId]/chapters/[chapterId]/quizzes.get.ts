export default defineEventHandler(async (event) => {
	const db = getDb(event);

	const chapterId = getRouterParam(event, "chapterId")!;

	const quizzes = await db.query.quizzesTable.findMany({
		where: (quizzesTable, { eq }) => eq(quizzesTable.chapterId, chapterId),
	});

	return quizzes;
});
