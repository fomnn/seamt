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

	return coursesAvailability;
});
