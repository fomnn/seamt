export interface GenerateCourseMessage {
	type: "generate_course";
	topic: string;
	courseId: string;
	userId: string;
}

export interface GenerateCheatsheetMessage {
	type: "generate_cheatsheet";
	topic: string;
	cheatsheetId: string;
	userId: string;
}

export interface TrackErrorMessage {
	type: "track_error";
	error: string;
}

export type QueueMessage = GenerateCourseMessage | GenerateCheatsheetMessage | TrackErrorMessage;
