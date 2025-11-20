export default defineEventHandler(async (event) => {
	const chapterId = getRouterParam(event, "chapterId")!;
	const db = getDb(event);

	const subChapters = await db.query.subChaptersTable.findMany({
		where: (subchaptersTable, { eq }) => eq(subchaptersTable.chapterId, chapterId),
	});

	return subChapters;
});
