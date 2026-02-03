import type { ModelMessage } from "ai";
import type { CourseChapterInsert, CourseInsert, CourseQuizInsert, CourseSubChapterInsert } from "../../db/schema";
import { eq } from "drizzle-orm";
import db from "~~/server/db";
import * as prompts from "~~/server/utils/ai/prompts/course-creation-prompts";
import * as validations from "~~/server/utils/ai/schemas/course-creation-schemas";
import { courseAvailabilityTable, courseChaptersTable, courseQuizzesTable, coursesTable, courseSubChaptersTable } from "../../db/schema";
import { handleGenerationProcessingError } from "./common";
import { generateAI } from "./core";

export interface CreateCourseInput {
	topic: string;
	courseId: string;
	userId: string;
}

export async function generateCourse(topic: string) {
	const courseDescriptionResult = await generateAI({
		objectSchema: validations.GenerateCourseDescriptionOutputSchema,
		userMessage: topic,
		systemMessage: prompts.generateCourseDescriptionPrompt,
		label: "course description",
	});
	const chapterTitlesResult = await generateAI({
		objectSchema: validations.GenerateChapterListOutputSchema,
		userMessage: topic,
		systemMessage: prompts.generateChapterListPrompt,
		previousMessages: courseDescriptionResult[1],
		label: "chapter list",
	});

	// Validate chapter titles
	if (!chapterTitlesResult[0] || chapterTitlesResult[0].length === 0) {
		throw createError({ statusCode: 400, message: "Failed to generate chapter list" });
	}

	// Generate chapters sequentially to avoid rate limiting
	const chapters = [];
	let previousMessages = chapterTitlesResult[1];

	for (let i = 0; i < chapterTitlesResult[0].length; i++) {
		const chapterTitle = chapterTitlesResult[0][i];
		if (!chapterTitle) {
			console.error(`Chapter title ${i + 1} is missing`);
			continue;
		}
		try {
			const chapterDescriptionResult = await generateAI({
				objectSchema: validations.GenerateChapterDescriptionOutputSchema,
				userMessage: chapterTitle.subject,
				systemMessage: prompts.generateChapterDescriptionPrompt,
				previousMessages,
				label: "chapter description",
			});
			const subChaptersResult = await generateAI({
				objectSchema: validations.GenerateChapterContentsOutputSchema,
				userMessage: chapterTitle.subject,
				systemMessage: prompts.generateChapterContentsPrompt,
				previousMessages: chapterDescriptionResult[1],
				label: "chapter contents",
			});
			const quizzesResult = await generateAI({
				objectSchema: validations.GenerateChapterQuizzesOutputSchema,
				systemMessage: prompts.generateChapterQuizzesPrompt,
				userMessage: subChaptersResult[0].map(subChapter => `title: ${subChapter.title}`).join(", "),
				previousMessages: subChaptersResult[1],
				label: "chapter quizzes",
			});

			previousMessages = quizzesResult[1];

			logger.success(`Generated chapter ${i + 1} of ${chapterTitlesResult[0].length}`);

			chapters.push({
				order: i + 1,
				description: chapterDescriptionResult[0].description,
				title: chapterTitle.subject,
				subChapters: subChaptersResult[0],
				quizzes: quizzesResult[0],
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
			description: courseDescriptionResult[0].description,
		},
		chapters,
	};
}

async function insertGeneratedCourseDataToDb({
	courseId,
	userId,
	data,
}: {
	courseId: string;
	userId: string;
	data: Awaited<ReturnType<typeof generateCourse>>;
}) {
	const { course, chapters } = data;

	const courseDataToInsert: CourseInsert = {
		id: courseId,
		topic: `${course.topic[0]?.toUpperCase() + course.topic.slice(1)}`,
		description: course.description,
		userId,
	};
	const chaptersDataToInsert: CourseChapterInsert[] = [];
	const subChaptersDataToInsert: CourseSubChapterInsert[] = [];
	const quizzesDataToInsert: CourseQuizInsert[] = [];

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

		if (!chapter.subChapters || !Array.isArray(chapter.subChapters)) {
			console.warn(`Chapter "${chapter.title}" has no subChapters or invalid subChapters format`);
			throw createError({ statusCode: 400, message: `Chapter "${chapter.title}" has no subChapters or invalid subChapters format` });
		}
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

		if (!chapter.quizzes || !Array.isArray(chapter.quizzes)) {
			console.warn(`Chapter "${chapter.title}" has no quizzes or invalid quizzes format`);
			throw createError({ statusCode: 400, message: `Chapter "${chapter.title}" has no quizzes or invalid quizzes format` });
		}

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

	await db.insert(coursesTable).values(courseDataToInsert);

	for (const chapterData of chaptersDataToInsert) {
		await db.insert(courseChaptersTable).values(chapterData);
	}

	for (const subChapterData of subChaptersDataToInsert) {
		await db.insert(courseSubChaptersTable).values(subChapterData);
	}

	for (const quizData of quizzesDataToInsert) {
		await db.insert(courseQuizzesTable).values(quizData);
	}

	await db.update(courseAvailabilityTable).set({
		status: "generated",
	}).where(
		eq(courseAvailabilityTable.courseId, courseId),
	);
}

export async function processCourseCreation({
	topic,
	courseId,
	userId,
}: CreateCourseInput) {
	try {
		const generatedCourseData = await generateCourse(topic);
		logger.success(`Generated ${generatedCourseData.chapters.length} chapters with subchapters`);

		// Validate that we have chapters
		if (!generatedCourseData.chapters || generatedCourseData.chapters.length === 0) {
			throw createError({ statusCode: 500, message: "No chapters generated" });
		}

		await insertGeneratedCourseDataToDb({ courseId, userId, data: generatedCourseData });

		logger.success(`Generated course with id ${courseId} and topic ${topic}`);
	}
	catch (error) {
		// Update course availability status to failed
		try {
			await db.update(courseAvailabilityTable).set({
				status: "failed",
			}).where(
				eq(courseAvailabilityTable.courseId, courseId),
			);
			logger.error(`Updated course ${courseId} status to failed`);
		}
		catch (updateError) {
			console.error("Failed to update course availability status", updateError);
		}

		handleGenerationProcessingError(error);
	}
}
