import type { QueueMessage } from "@server/types/queue";
import * as schema from "@server/db/schema";
import { AISDKError } from "ai";
import { DrizzleQueryError, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { generateCourse } from "./utils/course-generation";

globalThis.AI_SDK_LOG_WARNINGS = false;

export function getDb(d1: D1Database) {
	return drizzle(d1, { schema });
}

export default {
	async fetch(req, _env) {
		const url = new URL(req.url);

		if (url.pathname === "/health") {
			return new Response("ok");
		}

		return new Response(JSON.stringify({
			health: "ok",
		}), {
			headers: {
				"Content-Type": "application/json",
			},
		});
	},

	async queue(batch, env): Promise<void> {
		// oxlint-disable-next-line no-unused-vars

		const db = getDb(env.DB);
		for (const message of batch.messages) {
			const messageBody = message.body as unknown as QueueMessage | Error;

			console.log("Received message", messageBody);

			if (messageBody instanceof Error) {
				console.error(messageBody);

				break;
			}

			if (messageBody.type === "generate_course") {
				const { topic, courseId, userId } = messageBody;

				try {
					const { course, chapters } = await generateCourse(topic, env.DEEPSEEK_API_KEY);

					await db.insert(schema.coursesTable).values({
						id: courseId,
						topic,
						description: course.description,
						userId,
					});

					const chaptersDataToInsert: typeof schema.chaptersTable.$inferInsert[] = [];
					const subChaptersDataToInsert: typeof schema.subChaptersTable.$inferInsert[] = [];

					for (const chapter of chapters) {
						const chapterId = crypto.randomUUID();
						chaptersDataToInsert.push({
							id: chapterId,
							courseId,
							description: chapter.description,
							order: chapter.order,
							title: chapter.title,
						});

						for (const subChapter of chapter.subChapters) {
							subChaptersDataToInsert.push({
								chapterId,
								title: subChapter.title,
								content: subChapter.content,
							});
						}
					}

					await db.insert(schema.chaptersTable).values(chaptersDataToInsert);

					await db.insert(schema.subChaptersTable).values(subChaptersDataToInsert);

					await db.update(schema.courseAvailabilityTable).set({
						status: "generated",
					}).where(
						eq(schema.courseAvailabilityTable.courseId, courseId),
					);

					console.log(`Generated course with id ${courseId} and topic ${topic}`);
				}
				catch (error) {
					// retry if error is AISDKError or unknown error, if the error is DrizzleQueryError, do not retry
					if (error instanceof AISDKError) {
						console.log("AI SDK Error", {
							message: error.message,
							name: error.name,
							stack: error.stack,
							cause: error.cause,
						});
						throw error;
					}
					else if (error instanceof DrizzleQueryError) {
						console.log("Drizzle Query Error", {
							message: error.message,
							name: error.name,
							stack: error.stack,
							query: error.query,
							params: error.params,
							cause: error.cause,
						});
					}
					else {
						console.error("Unknown error", error);
						throw error;
					}
				}
			}
		}
	},
} satisfies ExportedHandler<Env, Error>;
