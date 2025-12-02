import type { z } from "zod";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { generateObject } from "ai";

export async function generateAI<T extends z.ZodObject | z.ZodArray>({ objectSchema, userMessage, systemMessage, apiKey }: {
	objectSchema: T;
	userMessage: string;
	systemMessage: string;
	apiKey: string;
}) {
	const deepseek = createDeepSeek({ apiKey });

	const { object } = await generateObject({
		model: deepseek("deepseek-chat"),
		temperature: 0.7,
		maxOutputTokens: 1500,
		schema: objectSchema,
		messages: [
			{
				role: "system",
				content: systemMessage,
			},
			{
				role: "user",
				content: userMessage,
			},
		],
	});

	return object;
}
