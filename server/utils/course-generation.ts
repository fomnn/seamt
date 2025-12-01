import type { z } from "zod";

import type { QueueMessage } from "../types/queue";
import * as prompts from "@@/server/data/course-generation-prompts";
import * as validations from "@@/server/validations/course-generation";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { AISDKError, generateObject } from "ai";
import { DrizzleError, DrizzleQueryError, eq } from "drizzle-orm";
import { courseAvailabilityTable, courseChaptersTable, courseQuizzesTable, coursesTable, courseSubChaptersTable } from "../db/schema";

/**
 * The courseId needed to track the course generation
 */
export async function addTopicToGenerateCourseQueue(topic: string, courseId: string, userId: string) {
	const event = useEvent();

	const message: QueueMessage = {
		type: "generate_course",
		topic,
		courseId,
		userId,
	};
	await event.context.cloudflare.env.QUEUE.send(message, { contentType: "json" });
}

async function generateCourseDescription(topic: string, apiKey: string) {
	const deepseek = createDeepSeek({ apiKey });

	const { object } = await generateObject({
		model: deepseek("deepseek-chat"),
		temperature: 0.7,
		maxOutputTokens: 1500,
		schema: validations.GenerateCourseDescriptionOutputSchema,
		messages: [
			{
				role: "system",
				content: prompts.generateCourseDescriptionPrompt,
			},
			{
				role: "user",
				content: topic,
			},
		],
	});

	return object;
}

async function generateChapterList(topic: string, apiKey: string) {
	const deepseek = createDeepSeek({ apiKey });

	const { object: subjects } = await generateObject({
		model: deepseek("deepseek-chat"),
		schema: validations.GenerateChapterListOutputSchema,
		messages: [
			{
				role: "system",
				content: prompts.generateChapterListPrompt,
			},
			{
				role: "user",
				content: topic,
			},
		],
	});

	return subjects;
}

async function generateChapterDescription(subject: string, apiKey: string) {
	const deepseek = createDeepSeek({ apiKey });

	const { object } = await generateObject({
		model: deepseek("deepseek-chat"),
		temperature: 0.7,
		maxOutputTokens: 1500,
		schema: validations.GenerateChapterDescriptionOutputSchema,
		messages: [
			{
				role: "system",
				content: prompts.generateChapterDescriptionPrompt,
			},
			{
				role: "user",
				content: subject,
			},
		],
	});

	return object;
}

async function generateChapterContents(subject: string, apiKey: string) {
	const deepseek = createDeepSeek({ apiKey });

	const { object: contents } = await generateObject({
		model: deepseek("deepseek-chat"),
		temperature: 0.7,
		maxOutputTokens: 3000,
		schema: validations.GenerateChapterContentsOutputSchema,
		messages: [
			{
				role: "system",
				content: prompts.generateChapterContentsPrompt,
			},
			{
				role: "user",
				content: subject,
			},
		],
	});

	return contents;
}

async function generateChapterQuizzes(content: z.infer<typeof validations.GenerateChapterContentsOutputSchema>, apiKey: string) {
	const deepseek = createDeepSeek({ apiKey });

	const { object: quizzes } = await generateObject({
		model: deepseek("deepseek-chat"),
		schema: validations.GenerateChapterQuizzesOutputSchema,
		messages: [
			{
				role: "system",
				content: prompts.generateChapterQuizzesPrompt,
			},
			{
				role: "user",
				content: JSON.stringify(content),
			},
		],
	});

	return quizzes;
};

export async function generateCourse(topic: string, apiKey: string) {
	const { description } = await generateCourseDescription(topic, apiKey);
	const chapterTitles = await generateChapterList(topic, apiKey);

	// Validate chapter titles
	if (!chapterTitles || chapterTitles.length === 0) {
		throw new Error("Failed to generate chapter list");
	}

	// Generate chapters sequentially to avoid rate limiting
	const chapters = [];
	for (let i = 0; i < chapterTitles.length; i++) {
		const chapterTitle = chapterTitles[i];
		if (!chapterTitle) {
			console.error(`Chapter title ${i + 1} is missing`);
			continue;
		}
		try {
			const { description, title } = await generateChapterDescription(chapterTitle.subject, apiKey);
			const subChapters = await generateChapterContents(chapterTitle.subject, apiKey);
			const quizzes = await generateChapterQuizzes(subChapters, apiKey);

			console.log(`Generated chapter ${i + 1} of ${chapterTitles.length}`);

			chapters.push({
				order: i + 1,
				description,
				title,
				subChapters,
				quizzes,
			});
		}
		catch (error) {
			console.error(`Failed to generate chapter ${i + 1}: ${chapterTitle?.subject}`, error);
			throw error;
		}
	}

	return {
		course: {
			topic,
			description,
		},
		chapters,
	};
}

async function insertGeneratedCourseDataToDb(
	d1: D1Database,
	courseId: string,
	userId: string,
	{ course, chapters }: Awaited<ReturnType<typeof generateCourse>>,
) {
	const db = getDb(d1);

	const chaptersDataToInsert: typeof courseChaptersTable.$inferInsert[] = [];
	const subChaptersDataToInsert: typeof courseSubChaptersTable.$inferInsert[] = [];
	const quizzesDataToInsert: typeof courseQuizzesTable.$inferInsert[] = [];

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

		if (chapter.quizzes && Array.isArray(chapter.quizzes)) {
			for (const quiz of chapter.quizzes) {
				// Validate quiz data
				if (!quiz.question || !quiz.options || !quiz.answer || !quiz.explanation) {
					console.warn(`Invalid quiz data in chapter "${chapter.title}"`, quiz);
					continue; // Skip invalid quiz instead of failing
				}

				quizzesDataToInsert.push({
					chapterId,
					question: quiz.question,
					options: quiz.options,
					answer: quiz.answer,
					explanation: quiz.explanation,
				});
			}
		}
		else {
			console.warn(`Chapter "${chapter.title}" has no quizzes or invalid quizzes format`);
		}
	}

	await db.insert(coursesTable).values({
		id: courseId,
		topic: `${course.topic[0]?.toUpperCase() + course.topic.slice(1)}`,
		description: course.description,
		userId,
	});

	for (const chapterData of chaptersDataToInsert) {
		await db.insert(courseChaptersTable).values(chapterData);
	}

	console.log("Inserted chapters", {
		chaptersDataToInsert,
	});

	for (const subChapterData of subChaptersDataToInsert) {
		await db.insert(courseSubChaptersTable).values(subChapterData);
	}

	console.log("Inserted subchapters", {
		subChaptersDataToInsert,
	});

	for (const quizData of quizzesDataToInsert) {
		await db.insert(courseQuizzesTable).values(quizData);
	}

	console.log("Inserted quizzes", {
		quizzesDataToInsert,
	});

	await db.update(courseAvailabilityTable).set({
		status: "generated",
	}).where(
		eq(courseAvailabilityTable.courseId, courseId),
	);
}

export async function processCourseGeneration(data: { topic: string; courseId: string; userId: string }, { apiKey, d1 }: { apiKey: string; d1: D1Database }) {
	const { topic, courseId, userId } = data;
	const db = getDb(d1);

	try {
		const generatedCourseData = await generateCourse(topic, apiKey);
		console.log(`Generated ${generatedCourseData.chapters.length} chapters with subchapters`);

		// Validate that we have chapters
		if (!generatedCourseData.chapters || generatedCourseData.chapters.length === 0) {
			throw new Error("No chapters generated");
		}

		await insertGeneratedCourseDataToDb(
			d1,
			courseId,
			userId,
			generatedCourseData,
		);

		console.log(`Generated course with id ${courseId} and topic ${topic}`);
	}
	catch (error) {
		// Update course availability status to failed
		try {
			await db.update(courseAvailabilityTable).set({
				status: "failed",
			}).where(
				eq(courseAvailabilityTable.courseId, courseId),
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
