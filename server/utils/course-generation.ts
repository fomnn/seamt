import type { QueueMessage } from "../types/queue";

import { createDeepSeek } from "@ai-sdk/deepseek";
import { AISDKError, generateObject } from "ai";
import { DrizzleError, DrizzleQueryError, eq } from "drizzle-orm";
import { z } from "zod";
import { chaptersTable, courseAvailabilityTable, coursesTable, subChaptersTable } from "../db/schema";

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
		schema: z.object({
			description: z.string(),
		}),
		messages: [
			{
				role: "system",
				content: `
You are an expert educational content creator. When the user provides a topic, generate a comprehensive description of the topic and output in this exact JSON format:

{
    "description": "string - brief overview of 1-2 sentences"
}

Guidelines:
- Keep description concise but informative
- Cover all fundamental aspects of the topic
- Ensure description is clear and engaging

EXAMPLE INPUT:
Machine Learning

EXAMPLE JSON OUTPUT:
{
    "description": "Machine Learning is a subset of artificial intelligence that enables computers to learn without being explicitly programmed... [brief overview of 1-2 sentences]"
}
        `,
			},
			{
				role: "user",
				content: `the topic is ${topic}`,
			},
		],
	});

	return object;
}

async function generateChapterList(topic: string, apiKey: string) {
	const deepseek = createDeepSeek({ apiKey });

	const { object: subjects } = await generateObject({
		model: deepseek("deepseek-chat"),
		schema: z.array(z.object({
			order: z.number().describe("The order of the subject"),
			subject: z.string().describe("The subject name"),
		})),
		messages: [
			{
				role: "system",
				content: `
You are an expert educational content creator. When the user provides a topic, generate a comprehensive list of subjects/chapters related to that topic and output them in this exact JSON format:

[
    {
        "order": 1,
        "subject": "string - clear and descriptive subject name"
    },
    {
        "order": 2,
        "subject": "string - clear and descriptive subject name"
    },
    {
        "order": 3,
        "subject": "string - clear and descriptive subject name"
    },
    {
        "order": 4,
        "subject": "string - clear and descriptive subject name"
    }
]

Guidelines:
- Create a logical learning progression from basic to advanced
- Include 5-8 key subjects/chapters
- Make each subject name clear and descriptive
- Cover all fundamental aspects of the topic
- Ensure subjects are distinct and not overlapping

EXAMPLE INPUT:
Machine Learning

EXAMPLE JSON OUTPUT:
[
    {
        "order": 1,
        "subject": "Introduction to Machine Learning Concepts"
    },
    {
        "order": 2,
        "subject": "Supervised Learning Algorithms"
    },
    {
        "order": 3,
        "subject": "Unsupervised Learning Techniques"
    },
    {
        "order": 4,
        "subject": "Neural Networks and Deep Learning"
    },
    {
        "order": 5,
        "subject": "Model Evaluation and Validation"
    },
    {
        "order": 6,
        "subject": "Real-world Applications and Case Studies"
    }
]

EXAMPLE INPUT:
Photosynthesis

EXAMPLE JSON OUTPUT:
[
    {
        "order": 1,
        "subject": "What is Photosynthesis? Basic Concepts"
    },
    {
        "order": 2,
        "subject": "The Photosynthesis Chemical Equation"
    },
    {
        "order": 3,
        "subject": "Light-Dependent Reactions"
    },
    {
        "order": 4,
        "subject": "Light-Independent Reactions (Calvin Cycle)"
    },
    {
        "order": 5,
        "subject": "Factors Affecting Photosynthesis Rate"
    },
    {
        "order": 6,
        "subject": "Photosynthesis in Different Plant Types"
    },
    {
        "order": 7,
        "subject": "Importance of Photosynthesis in Ecosystems"
    }
]
    `,

			},
			{
				role: "user",
				content: `the topic is ${topic}`,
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
		schema: z.object({
			title: z.string(),
			description: z.string(),
		}),
		messages: [
			{
				role: "system",
				content: `
You are an expert educational content creator. When the user provides a topic, generate structured learning material and output in this exact JSON format:

{
    "title": "string - clear and engaging title",
    "description": "string - brief overview of 1-2 sentences",
}

Guidelines:
- Make the title specific and appealing
- Keep description concise but informative
- Content should be well-structured, educational, and easy to understand
- Include practical examples where relevant
- Cover fundamental concepts thoroughly

EXAMPLE INPUT:
Machine Learning

EXAMPLE JSON OUTPUT:
{
    "title": "Fundamentals of Machine Learning",
    "description": "Learn the basic concepts, types, and real-world applications of machine learning algorithms",
}
        `,
			},
			{
				role: "user",
				content: `the topic is ${subject}`,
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
		schema: z.array(z.object({
			title: z.string().describe("The content section title"),
			content: z.string().describe("The detailed content explanation"),
		})),
		messages: [
			{
				role: "system",
				content: `
You are an expert educational content creator. When the user provides a subject/chapter topic, generate detailed learning content sections and output them in this exact JSON format:

[
    {
        "title": "string - clear section title",
        "content": "string - detailed explanation with examples and key points"
    },
    {
        "title": "string - clear section title",
        "content": "string - detailed explanation with examples and key points"
    }
]

Guidelines:
- Create 3-5 content sections that cover the subject comprehensively
- Each section should have a clear, descriptive title
- Content should be detailed, educational, and easy to understand
- Include practical tips, and important notes
- Use markdown formatting for lists, bold, italic, etc.
- Progress from basic concepts to more advanced topics
- Make content engaging and suitable for learners

EXAMPLE INPUT:
Python Variables and Data Types

EXAMPLE JSON OUTPUT:
[
    {
        "title": "Memahami variabel",
        "content": "Variabel adalah penampung nilai. Python tidak perlu deklarasi tipe secara eksplisit, sehingga kamu bisa langsung menuliskan nama variabel dan nilainya.\\n- Gunakan nama variabel yang deskriptif, misalnya \`total_siswa\`.\\n- Python bersifat case-sensitive: \`Data\` berbeda dengan \`data\`."
    },
    {
        "title": "Tipe data dasar",
        "content": "Python memiliki tipe data utama seperti \`int\`, \`float\`, \`str\`, \`bool\`, dan struktur data seperti \`list\`, \`tuple\`, dan \`dict\`.\\nPastikan tipe data sesuai dengan operasi yang ingin dilakukan untuk menghindari runtime error."
    },
    {
        "title": "Konversi tipe data",
        "content": "Kamu dapat mengonversi tipe data menggunakan fungsi bawaan seperti \`int()\`, \`float()\`, \`str()\`.\\n- Contoh: \`int('123')\` menghasilkan 123\\n- Hati-hati dengan konversi yang tidak valid, seperti \`int('abc')\` akan menghasilkan error."
    },
    {
        "title": "Operasi pada variabel",
        "content": "Variabel dapat digunakan dalam berbagai operasi aritmatika, string concatenation, dan operasi logika.\\n- Aritmatika: \`x + y\`, \`x * y\`\\n- String: \`nama + ' ' + belakang\`\\n- Logika: \`x > 10 and y < 5\`"
    },
    {
				"title": "Contoh Kasus",
				"content": "Variabel memudahkan kamu menyimpan nilai dan memodifikasi sesuai kebutuhan. Kenali tipe data agar operasi berjalan mulus."
		}
]

EXAMPLE INPUT:
Introduction to Machine Learning

EXAMPLE JSON OUTPUT:
[
    {
        "title": "What is Machine Learning?",
        "content": "Machine Learning is a subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed.\\n- It uses algorithms to identify patterns in data\\n- Applications include recommendation systems, image recognition, and predictive analytics\\n- Three main types: supervised, unsupervised, and reinforcement learning"
    },
    {
        "title": "Key Components of ML Systems",
        "content": "Every machine learning system consists of three essential components:\\n- \`Data\`: The raw information used for training\\n- \`Model\`: The algorithm that learns patterns\\n- \`Predictions\`: The output generated by the trained model\\nQuality of data directly impacts model performance."
    },
    {
        "title": "The Learning Process",
        "content": "Machine learning follows a systematic process:\\n1. Collect and prepare data\\n2. Choose an appropriate algorithm\\n3. Train the model on training data\\n4. Evaluate performance on test data\\n5. Fine-tune and optimize\\n6. Deploy for real-world use"
    },
    {
        "title": "Common Applications",
        "content": "Machine learning powers many modern technologies:\\n- \`Email filtering\`: Spam detection\\n- \`Healthcare\`: Disease diagnosis and drug discovery\\n- \`Finance\`: Fraud detection and algorithmic trading\\n- \`Transportation\`: Self-driving cars\\n- \`Entertainment\`: Content recommendations on Netflix and Spotify"
    }
]
        `,
			},
			{
				role: "user",
				content: `the subject is ${subject}`,
			},
		],
	});

	return contents;
}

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

			console.log(`Generated chapter ${i + 1} of ${chapterTitles.length}`);

			chapters.push({
				order: i + 1,
				description,
				title,
				subChapters,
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

export async function processCourseGeneration(data: { topic: string; courseId: string; userId: string }, { apiKey, d1 }: { apiKey: string; d1: D1Database }) {
	const { topic, courseId, userId } = data;
	const db = getDb(d1);

	try {
		const { course, chapters } = await generateCourse(topic, apiKey);
		console.log(`Generated ${chapters.length} chapters with subchapters`);

		// Validate that we have chapters
		if (!chapters || chapters.length === 0) {
			throw new Error("No chapters generated");
		}

		const chaptersDataToInsert: typeof chaptersTable.$inferInsert[] = [];
		const subChaptersDataToInsert: typeof subChaptersTable.$inferInsert[] = [];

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

		await db.insert(coursesTable).values({
			id: courseId,
			topic,
			description: course.description,
			userId,
		});

		for (const chapterData of chaptersDataToInsert) {
			await db.insert(chaptersTable).values(chapterData);
		}

		console.log("Inserted chapters");

		for (const subChapterData of subChaptersDataToInsert) {
			await db.insert(subChaptersTable).values(subChapterData);
		}

		console.log("Inserted subchapters");

		await db.update(courseAvailabilityTable).set({
			status: "generated",
		}).where(
			eq(courseAvailabilityTable.courseId, courseId),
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
