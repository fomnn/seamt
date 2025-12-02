import type { QueueMessage } from "~~/server/types/queue";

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

export async function generateCheatsheet(topic: string, apiKey: string): Promise<string> {
	// TODO: Implement cheatsheet generation logic
	return "Generated cheatsheet content";
}
