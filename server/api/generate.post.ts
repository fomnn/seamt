import { randomUUID } from "node:crypto";
import { cheatsheetAvailabilityTable, courseAvailabilityTable } from "~~/server/db/schema";
import { GenerationBodySchema } from "~~/shared/validations/course-creation";

export default defineEventHandler(async (event) => {
	const db = getDb(event);
	const { topic, type } = await readValidatedBody(event, GenerationBodySchema.parse);
	const { user } = await requireUserSession(event);

	if (type === "course") {
		const courseId = randomUUID();
		await addTopicToGenerateCourseQueue(topic, courseId, user.id);
		console.log("send to queue");
		await db.insert(courseAvailabilityTable).values({
			courseId,
			status: "in_progress",
			topic,
			userId: user.id,
		});
	}
	else if (type === "cheatsheet") {
		const cheatsheetId = randomUUID();
		await addTopicToGenerateCheatsheetQueue(topic, cheatsheetId, user.id);
		console.log("send to queue");
		await db.insert(cheatsheetAvailabilityTable).values({
			cheatsheetId,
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
