export default defineEventHandler(async (event) => {
	const session = await requireUserSession(event);
	const db = getDb(event);

	const coursesAvailability = await db.query.courseAvailabilityTable.findMany({
		where: (courseAvailabilityTable, { eq, and, or, gte }) => and(
			or(
				eq(courseAvailabilityTable.status, "in_progress"),
				and(
					eq(courseAvailabilityTable.status, "generated"),
					gte(courseAvailabilityTable.createdAt, new Date(Date.now() - 1000 * 60 * 60 * 24)), // 24 hours
				),
			),
			eq(courseAvailabilityTable.userId, session.user.id),
		),
	});

	const cheatsheetsAvailability = await db.query.cheatsheetAvailabilityTable.findMany({
		where: (cheatsheetAvailabilityTable, { eq, and, or, gte }) => and(
			or(
				eq(cheatsheetAvailabilityTable.status, "in_progress"),
				and(
					eq(cheatsheetAvailabilityTable.status, "generated"),
					gte(cheatsheetAvailabilityTable.createdAt, new Date(Date.now() - 1000 * 60 * 60 * 24)), // 24 hours
				),
			),
			eq(cheatsheetAvailabilityTable.userId, session.user.id),
		),
	});

	const resourcesAvailability = [...coursesAvailability, ...cheatsheetsAvailability].sort((a, b) => {
		if (!a.createdAt || !b.createdAt) {
			return 0;
		}
		return b.createdAt.getTime() - a.createdAt.getTime();
	});

	return resourcesAvailability;
});
