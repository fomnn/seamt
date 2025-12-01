import { randomUUID } from "node:crypto";
import { courseAvailabilityTable } from "~~/server/db/schema";
import { CreateCourseBodySchema } from "~~/shared/validations/course-creation";

export default defineEventHandler(async (event) => {
	const db = getDb(event);
	const { topic, type } = await readValidatedBody(event, CreateCourseBodySchema.parse);
	const { user } = await requireUserSession(event);

	const courseId = randomUUID();

	if (type === "course") {
		await addTopicToGenerateCourseQueue(topic, courseId, user.id);
		console.log("send to queue");
		await db.insert(courseAvailabilityTable).values({
			courseId,
			status: "in_progress",
			topic,
			userId: user.id,
		});
	}
	else {
		return;
	}

	return null;
});
