import type { ModelMessage } from "ai";
import type { CourseChapterInsert, CourseInsert, CourseQuizInsert, CourseSubChapterInsert } from "../../db/schema";
import { eq } from "drizzle-orm";
import { MAX_SUBCHAPTER_GENERATION_ATTEMPTS, MAX_SUBCHAPTER_HISTORY_FOR_PROMPT, MIN_SUBCHAPTERS_PER_CHAPTER } from "~~/server/constants/resource-creation";
import db from "~~/server/db";
import * as prompts from "~~/server/utils/ai/prompts/course-creation-prompts";
import * as validations from "~~/server/utils/ai/schemas/course-creation-schemas";
import { courseAvailabilityTable, courseChaptersTable, courseQuizzesTable, coursesTable, courseSubChaptersTable } from "../../db/schema";
import { generateAI, handleGenerationProcessingError } from "./common";

globalThis.AI_SDK_LOG_WARNINGS = false;

export interface CreateCourseInput {
  topic: string;
  courseId: string;
  userId: string;
}

interface GeneratedSubChapter {
  title: string;
  content: string;
}

const whitespaceRegex = /\s+/g;
const htmlTagRegex = /<[^>]+>/g;

function normalizeText(value: string) {
  return value.replace(whitespaceRegex, " ").trim().toLowerCase();
}

function normalizeHtmlContent(value: string) {
  return normalizeText(value.replace(htmlTagRegex, " "));
}

function buildSubChapterUserMessage({
  chapterSubject,
  previousTitles,
  retryInstruction,
}: {
  chapterSubject: string;
  previousTitles: string[];
  retryInstruction?: string;
}) {
  const sections = [
    `Topik chapter: ${chapterSubject}`,
    retryInstruction ? `Instruksi tambahan: ${retryInstruction}` : undefined,
    previousTitles.length
      ? `Subchapter sebelumnya:\n${previousTitles.map(title => `- ${title}`).join("\n")}`
      : "Subchapter sebelumnya: (belum ada)",
  ];

  return sections.filter(Boolean).join("\n\n");
}

function registerSubChapterSignatures({
  acceptedSubChapters,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
}: {
  acceptedSubChapters: GeneratedSubChapter[];
  seenTitleSet: Set<string>;
  seenContentSet: Set<string>;
  previousTitlesHistory: string[];
}) {
  for (const subChapter of acceptedSubChapters) {
    seenTitleSet.add(normalizeText(subChapter.title));
    seenContentSet.add(normalizeHtmlContent(subChapter.content));
    previousTitlesHistory.push(subChapter.title);
  }

  while (previousTitlesHistory.length > MAX_SUBCHAPTER_HISTORY_FOR_PROMPT) {
    previousTitlesHistory.shift();
  }
}

function partitionUniqueSubChapters({
  generated,
  seenTitleSet,
  seenContentSet,
}: {
  generated: GeneratedSubChapter[];
  seenTitleSet: Set<string>;
  seenContentSet: Set<string>;
}) {
  const unique: GeneratedSubChapter[] = [];
  const duplicates: GeneratedSubChapter[] = [];
  const localTitleSet = new Set<string>();
  const localContentSet = new Set<string>();

  for (const subChapter of generated) {
    const normalizedTitle = normalizeText(subChapter.title);
    const normalizedContent = normalizeHtmlContent(subChapter.content);
    const isDuplicate
      = seenTitleSet.has(normalizedTitle)
        || seenContentSet.has(normalizedContent)
        || localTitleSet.has(normalizedTitle)
        || localContentSet.has(normalizedContent);

    if (isDuplicate) {
      duplicates.push(subChapter);
    }
    else {
      unique.push(subChapter);
      localTitleSet.add(normalizedTitle);
      localContentSet.add(normalizedContent);
    }
  }

  return { unique, duplicates };
}

async function generateUniqueSubChapters({
  chapterTitle,
  previousMessages,
  seenTitleSet,
  seenContentSet,
  previousTitlesHistory,
}: {
  chapterTitle: string;
  previousMessages: ModelMessage[];
  seenTitleSet: Set<string>;
  seenContentSet: Set<string>;
  previousTitlesHistory: string[];
}) {
  let attempt = 0;
  let retryInstruction = "";
  let lastMessages: ModelMessage[] = previousMessages;

  while (attempt < MAX_SUBCHAPTER_GENERATION_ATTEMPTS) {
    const userMessage = buildSubChapterUserMessage({
      chapterSubject: chapterTitle,
      previousTitles: previousTitlesHistory,
      retryInstruction: retryInstruction || undefined,
    });

    const subChaptersResult = await generateAI({
      objectSchema: validations.GenerateChapterContentsOutputSchema,
      userMessage,
      systemMessage: prompts.generateChapterContentsPrompt,
      previousMessages,
      label: attempt === 0 ? "chapter contents" : `chapter contents retry ${attempt}`,
    });

    lastMessages = subChaptersResult[1];
    const { unique, duplicates } = partitionUniqueSubChapters({
      generated: subChaptersResult[0],
      seenTitleSet,
      seenContentSet,
    });

    if (unique.length >= MIN_SUBCHAPTERS_PER_CHAPTER && duplicates.length === 0) {
      registerSubChapterSignatures({
        acceptedSubChapters: unique,
        seenTitleSet,
        seenContentSet,
        previousTitlesHistory,
      });
      return [unique, lastMessages] as [GeneratedSubChapter[], ModelMessage[]];
    }

    const duplicateTitles = duplicates.map(sub => `"${sub.title}"`).join(", ");
    logger.warn(
      `Duplicate or insufficient subchapters detected for chapter "${chapterTitle}" (attempt ${attempt + 1}). `
      + `${duplicates.length ? `Duplicates: ${duplicateTitles}. ` : ""}`
      + `Unique count: ${unique.length}. Retrying...`,
    );

    retryInstruction = [
      duplicates.length
        ? `Hindari mengulang subchapter berikut karena sudah ada di bab lain: ${duplicateTitles}.`
        : undefined,
      unique.length < MIN_SUBCHAPTERS_PER_CHAPTER
        ? `Berikan setidaknya ${MIN_SUBCHAPTERS_PER_CHAPTER} subchapter yang benar-benar berbeda fokusnya.`
        : undefined,
    ]
      .filter(Boolean)
      .join(" ");

    attempt += 1;
  }

  throw createError({
    statusCode: 500,
    message: `Failed to generate unique subchapters for chapter "${chapterTitle}" after ${MAX_SUBCHAPTER_GENERATION_ATTEMPTS} attempts`,
  });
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
  const seenTitleSet = new Set<string>();
  const seenContentSet = new Set<string>();
  const previousTitlesHistory: string[] = [];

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
      const [subChapters, subChapterMessages] = await generateUniqueSubChapters({
        chapterTitle: chapterTitle.subject,
        previousMessages: chapterDescriptionResult[1],
        seenTitleSet,
        seenContentSet,
        previousTitlesHistory,
      });
      const quizzesResult = await generateAI({
        objectSchema: validations.GenerateChapterQuizzesOutputSchema,
        systemMessage: prompts.generateChapterQuizzesPrompt,
        userMessage: subChapters.map(subChapter => `title: ${subChapter.title}`).join(", "),
        previousMessages: subChapterMessages,
        label: "chapter quizzes",
      });

      previousMessages = quizzesResult[1];

      logger.success(`Generated chapter ${i + 1} of ${chapterTitlesResult[0].length}`);

      chapters.push({
        order: i + 1,
        description: chapterDescriptionResult[0].description,
        title: chapterTitle.subject,
        subChapters,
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
