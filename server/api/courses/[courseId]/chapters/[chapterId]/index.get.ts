export default defineEventHandler(async (event) => {
	const db = getDb(event);

	const chapterId = getRouterParam(event, "chapterId")!;

	const chapter = await db.query.chaptersTable.findFirst({
		where: (chapters, { eq }) => eq(chapters.id, chapterId),
	});

	return chapter;
});
