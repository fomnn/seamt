import z from "zod";

export const GenerateCheatsheetDescriptionOutputSchema = z.object({
	title: z.string().describe("The cheatsheet title"),
	description: z.string().describe("The cheatsheet content"),
});

export const GenerateCheatsheetSectionsOutputSchema = z.array(z.object({
	title: z.string().describe("The section title"),
	description: z.string().describe("The section description"),
}));

export const GenerateCheatsheetSectionEntriesOutputSchema = z.array(z.object({
	content: z.string().describe("The section entry content"),
}));
