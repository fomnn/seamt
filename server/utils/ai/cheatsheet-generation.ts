import type { CheatsheetInsert, CheatsheetSectionEntryInsert, CheatsheetSectionInsert } from "~~/server/db/schema";
import type { QueueMessage } from "~~/server/types/queue";
import { eq } from "drizzle-orm";
import { cheatsheetAvailabilityTable, cheatsheetSectionEntriesTable, cheatsheetSectionsTable, cheatsheetsTable } from "~~/server/db/schema";
import * as prompts from "~~/server/utils/ai/prompts/cheatsheet-generation-prompts";
import * as validations from "~~/server/utils/ai/schemas/cheatsheet-generation";
import { handleGenerationProcessingError } from "./common";

// The courseId needed to track the cheatsheet generation
export async function addTopicToGenerateCheatsheetQueue(topic: string, cheatsheetId: string, userId: string) {
	const event = useEvent();

	const message: QueueMessage = {
		type: "generate_cheatsheet",
		topic,
		userId,
		cheatsheetId,
	};
	await event.context.cloudflare.env.QUEUE.send(message, { contentType: "json" });
}

export async function generateCheatsheet(topic: string, apiKey: string) {
	const { title: generatedTitle, description: generatedDescription } = await generateAI({
		apiKey,
		objectSchema: validations.GenerateCheatsheetDescriptionOutputSchema,
		systemMessage: prompts.generateCheatsheetDescriptionPrompt,
		userMessage: topic,
	});

	const generatedSections = await generateAI({
		apiKey,
		objectSchema: validations.GenerateCheatsheetSectionsOutputSchema,
		systemMessage: prompts.generateCheatsheetSectionsPrompt,
		userMessage: generatedTitle,
	});

	const sections = [];
	for (let i = 0; i < generatedSections.length; i++) {
		const section = generatedSections[i];

		if (!section) {
			console.error(`section ${i + 1} is missing`);
			continue;
		}

		const generatedSectionEntries = await generateAI({
			apiKey,
			objectSchema: validations.GenerateCheatsheetSectionEntriesOutputSchema,
			systemMessage: prompts.generateCheatsheetSectionEntriesPrompt,
			userMessage: `title: ${section.title}, description: ${section.description}`,
		});

		sections.push({
			order: i + 1,
			title: section.title,
			description: section.description,
			entries: generatedSectionEntries.map((entry, index) => ({
				order: index + 1,
				title: entry.title,
				content: entry.content,
			})),
		});
	}

	return {
		cheatsheet: {
			title: generatedTitle,
			description: generatedDescription,
		},
		sections,
	};
}

async function insertGeneratedCheatsheetDataToDb({
	d1,
	cheatsheetId,
	userId,
	data,
}: {
	d1: D1Database;
	cheatsheetId: string;
	userId: string;
	data: Awaited<ReturnType<typeof generateCheatsheet>>;
}) {
	const db = getDb(d1);
	const { cheatsheet, sections } = data;

	const cheatsheetDataToInsert: CheatsheetInsert = {
		id: cheatsheetId,
		title: cheatsheet.title,
		description: cheatsheet.description,
		userId,
	};
	const sectionsDataToInsert: CheatsheetSectionInsert[] = [];
	const sectionEntriesDataToInsert: CheatsheetSectionEntryInsert[] = [];

	for (const section of sections) {
		// Validate section data
		if (!section.title || !section.description) {
			console.error(`Section ${section.order} is missing title or description`);
			continue;
		}

		const sectionId = crypto.randomUUID();
		sectionsDataToInsert.push({
			id: sectionId,
			cheatsheetId,
			order: section.order,
			title: section.title,
			description: section.description,
		});

		if (!section.entries || !Array.isArray(section.entries)) {
			console.error(`Section ${section.order} has no entries or invalid entries format`);
			throw createError({ statusCode: 400, message: `Section ${section.order} has no entries or invalid entries format` });
		}

		for (const entry of section.entries) {
			// Validate entry data
			if (!entry.title || !entry.content) {
				console.error(`Entry ${entry.order} in section ${section.order} is missing title or content`);
				continue;
			}

			sectionEntriesDataToInsert.push({
				id: crypto.randomUUID(),
				sectionId,
				order: entry.order,
				title: entry.title,
				content: entry.content,
			});
		}

		await db.update(cheatsheetAvailabilityTable).set({
			status: "generated",
		}).where(
			eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId),
		);
	}

	await db.insert(cheatsheetsTable).values(cheatsheetDataToInsert);
	for (const sectionData of sectionsDataToInsert) {
		await db.insert(cheatsheetSectionsTable).values(sectionData);
	}
	for (const sectionEntryData of sectionEntriesDataToInsert) {
		await db.insert(cheatsheetSectionEntriesTable).values(sectionEntryData);
	}
};

export async function processCheatsheetGeneration(data: { topic: string; cheatsheetId: string; userId: string }, { apiKey, d1 }: { apiKey: string; d1: D1Database }) {
	const { topic, cheatsheetId, userId } = data;
	const db = getDb(d1);

	try {
		const generatedCheatsheetData = await generateCheatsheet(topic, apiKey);
		console.log(`Generated ${generatedCheatsheetData.sections.length} sections with entries`);

		if (!generatedCheatsheetData.sections || generatedCheatsheetData.sections.length === 0) {
			throw createError({ statusCode: 500, message: "No sections generated" });
		}

		await insertGeneratedCheatsheetDataToDb({ d1, cheatsheetId, userId, data: generatedCheatsheetData });
	}
	catch (error) {
		// Update cheatsheet availability status to failed
		try {
			await db.update(cheatsheetAvailabilityTable).set({
				status: "failed",
			}).where(
				eq(cheatsheetAvailabilityTable.cheatsheetId, cheatsheetId),
			);
			console.log(`Updated cheatsheet ${cheatsheetId} status to failed`);
		}
		catch (updateError) {
			console.error("Failed to update cheatsheet availability status", updateError);
		}

		handleGenerationProcessingError(error);
	}
}
