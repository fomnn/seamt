import type { QueueMessage } from "@server/types/queue";
import * as schema from "@server/db/schema";
import { AISDKError } from "ai";
import { DrizzleError, DrizzleQueryError, eq } from "drizzle-orm";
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
					console.log(`Starting course generation for topic: ${topic}`);
					const { course, chapters } = await generateCourse(topic, env.DEEPSEEK_API_KEY);
					console.log(`Generated ${chapters.length} chapters with subchapters`);

					// Validate that we have chapters
					if (!chapters || chapters.length === 0) {
						throw new Error("No chapters generated");
					}

					await db.insert(schema.coursesTable).values({
						id: courseId,
						topic,
						description: course.description,
						userId,
					});

					const chaptersDataToInsert: typeof schema.chaptersTable.$inferInsert[] = [];
					const subChaptersDataToInsert: typeof schema.subChaptersTable.$inferInsert[] = [];

					console.log(`Processing ${chapters.length} chapters for insertion`);
					for (const chapter of chapters) {
						// Validate chapter data
						if (!chapter.title || !chapter.description) {
							console.error("Invalid chapter data", chapter);
							throw new Error(`Invalid chapter data: missing title or description`);
						}

						const chapterId = crypto.randomUUID();
						chaptersDataToInsert.push({
							id: chapterId,
							courseId,
							description: chapter.description,
							order: chapter.order,
							title: chapter.title,
						});

						if (chapter.subChapters && Array.isArray(chapter.subChapters)) {
							for (const subChapter of chapter.subChapters) {
								// Validate subChapter data
								if (!subChapter.title || !subChapter.content) {
									console.warn(`Invalid subChapter data in chapter "${chapter.title}"`, subChapter);
									continue; // Skip invalid subchapter instead of failing
								}

								subChaptersDataToInsert.push({
									chapterId,
									title: subChapter.title,
									content: subChapter.content,
								});
							}
						}
						else {
							console.warn(`Chapter "${chapter.title}" has no subChapters or invalid subChapters format`);
						}
					}

					console.log(`Inserting ${chaptersDataToInsert.length} chapters`);

					// Batch insert chapters if there are many
					if (chaptersDataToInsert.length > 20) {
						const CHAPTER_BATCH_SIZE = 20;
						for (let i = 0; i < chaptersDataToInsert.length; i += CHAPTER_BATCH_SIZE) {
							const batch = chaptersDataToInsert.slice(i, i + CHAPTER_BATCH_SIZE);
							await db.insert(schema.chaptersTable).values(batch);
							console.log(`Inserted chapter batch ${Math.floor(i / CHAPTER_BATCH_SIZE) + 1}: ${batch.length} chapters`);
						}
					}
					else {
						await db.insert(schema.chaptersTable).values(chaptersDataToInsert);
					}

					if (subChaptersDataToInsert.length > 0) {
						console.log(`Inserting ${subChaptersDataToInsert.length} sub-chapters in batches`);

						// Batch insert to avoid D1 parameter limit
						// D1 has a limit on parameters per query, so we batch insert
						const BATCH_SIZE = 50; // Safe batch size to stay under parameter limits
						for (let i = 0; i < subChaptersDataToInsert.length; i += BATCH_SIZE) {
							const batch = subChaptersDataToInsert.slice(i, i + BATCH_SIZE);
							await db.insert(schema.subChaptersTable).values(batch);
							console.log(`Inserted batch ${Math.floor(i / BATCH_SIZE) + 1}: ${batch.length} sub-chapters`);
						}

						console.log(`Successfully inserted all ${subChaptersDataToInsert.length} sub-chapters`);
					}
					else {
						console.warn("No sub-chapters to insert");
					}

					await db.update(schema.courseAvailabilityTable).set({
						status: "generated",
					}).where(
						eq(schema.courseAvailabilityTable.courseId, courseId),
					);

					console.log(`Generated course with id ${courseId} and topic ${topic}`);
				}
				catch (error) {
					// Update course availability status to failed
					try {
						await db.update(schema.courseAvailabilityTable).set({
							status: "failed",
						}).where(
							eq(schema.courseAvailabilityTable.courseId, courseId),
						);
						console.log(`Updated course ${courseId} status to failed`);
					}
					catch (updateError) {
						console.error("Failed to update course availability status", updateError);
					}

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
					else if (error instanceof DrizzleError) {
						console.log("Drizzle Error", {
							message: error.message,
							name: error.name,
							stack: error.stack,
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
