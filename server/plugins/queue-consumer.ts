import type { QueueMessage } from "../types/queue";

globalThis.AI_SDK_LOG_WARNINGS = false;

export default defineNitroPlugin((nitroApp) => {
	nitroApp.hooks.hook("cloudflare:queue", async ({ batch, env }) => {
		const d1 = (env as any).DB as D1Database;
		const deepseekApiKey = (env as any).DEEPSEEK_API_KEY as string;

		for (const message of batch.messages) {
			const messageBody = message.body as unknown as QueueMessage | Error;

			console.log("Received message", messageBody);

			if (messageBody instanceof Error) {
				console.error(messageBody);

				break;
			}

			if (messageBody.type === "generate_course") {
				const { topic, courseId, userId } = messageBody;

				await processCourseGeneration({
					topic,
					courseId,
					userId,
				}, {
					apiKey: deepseekApiKey,
					d1,
				});
			}
			else if (messageBody.type === "generate_cheatsheet") {
				const { topic, cheatsheetId, userId } = messageBody;

				await processCheatsheetGeneration({
					topic,
					cheatsheetId,
					userId,
				}, {
					apiKey: deepseekApiKey,
					d1,
				});
			}
		}
	});
});
