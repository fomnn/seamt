import type { EventHandlerRequest, H3Event } from "h3";
import z from "zod";

const DetailCourseParamsSchema = z.object({
	courseId: z.string(),
});

export default defineCachedEventHandler(async (event) => {
	const db = getDb(event);
	const { courseId } = await getValidatedRouterParams(event, DetailCourseParamsSchema.parse);

	const course = await db.query.coursesTable.findFirst({
		where: (coursesTable, { eq }) => eq(coursesTable.id, courseId),
	});

	if (!course) {
		throw createError({ statusCode: 404, statusMessage: "Course not found" });
	}

	return course;
}, {
	name: "course",
	getKey: (event: H3Event<EventHandlerRequest>) => {
		const courseId = getRouterParam(event, "courseId")!;
		return courseId;
	},
	maxAge: 60 * 60 * 24 * 30, // 30 days
	swr: false,
});
