export default defineEventHandler(async (event) => {
	const courseId = getRouterParam(event, "courseId")!;
	const db = getDb(event);

	const chapters = await db.query.chaptersTable.findMany({
		where: (chaptersTable, { eq }) => eq(chaptersTable.courseId, courseId),
	});

	return chapters;
});
