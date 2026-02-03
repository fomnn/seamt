import type { ModelMessage } from "ai";
import { createDeepSeek } from "@ai-sdk/deepseek";
import { generateText, Output } from "ai";
import { z } from "zod";

const deepseek = createDeepSeek({ apiKey: process.env.DEEPSEEK_API_KEY });

export async function generateAI<T extends z.ZodObject | z.ZodArray>({
	objectSchema,
	userMessage,
	systemMessage,
	previousMessages,
	label,
}: {
	objectSchema: T;
	userMessage: string;
	systemMessage: string;
	previousMessages?: ModelMessage[];
	label?: string;
}) {
	const messages: ModelMessage[] = [
		...(previousMessages ?? []),
		{
			role: "system",
			content: systemMessage,
		},
		{
			role: "user",
			content: userMessage,
		},
	];

	const outputSchema = objectSchema instanceof z.ZodObject
		? Output.object({ schema: objectSchema })
		: objectSchema instanceof z.ZodArray
			? Output.array({ element: objectSchema.unwrap() })
			: undefined;

	const { output } = await generateText({
		model: deepseek("deepseek-chat"),
		temperature: 0.7,
		maxOutputTokens: 8000,
		messages,
		output: outputSchema,

	});

	const validatedOutput = objectSchema.parse(output);

	if (label) {
		logger.success(`Generated ${label} for ${userMessage}`);
	}

	return [validatedOutput, messages] as [z.infer<typeof objectSchema>, ModelMessage[]];
}
