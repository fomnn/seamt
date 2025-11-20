import type { QueueMessage } from "../types/queue";

export default defineNitroPlugin((nitroApp) => {
	nitroApp.hooks.hook("cloudflare:queue", async ({ batch }) => {
		console.log("Received batch", batch);
		for (const message of batch.messages) {
			const messageBody = message.body as unknown as QueueMessage | Error;

			console.log("Received message", messageBody);

			if (messageBody instanceof Error) {
				console.error(messageBody);

				break;
			}

			if (messageBody.type === "generate_course") {
				const { topic, courseId, userId } = messageBody;

				console.log({
					topic,
					courseId,
					userId,
				});
			}
		}
	});
});
