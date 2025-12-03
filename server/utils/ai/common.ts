import { AISDKError } from "ai";
import { DrizzleError, DrizzleQueryError } from "drizzle-orm";

export function handleGenerationProcessingError(error: unknown) {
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
