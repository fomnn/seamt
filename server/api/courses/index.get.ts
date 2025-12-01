import z from "zod/v4";

const getCoursesQuerySchema = z.object({
	mine: z.enum(["true", "false"]).optional().default("false"),
});

export default defineEventHandler(async (event) => {
	const db = getDb(event);
	const { mine } = await getValidatedQuery(event, getCoursesQuerySchema.parse);

	const session = await getUserSession(event);

	if (mine === "true" && !session.user) {
		throw createError({
			statusCode: 401,
			statusMessage: "Unauthorized",
			message: "You must be logged in to view your courses",
		});
	}

	const courses = await db.query.coursesTable.findMany({
		with: {
			chapters: true,
		},
		where: (coursesTable, { eq }) => mine === "true" && session.user ? eq(coursesTable.userId, session.user.id) : undefined,
	});

	return courses;
});
