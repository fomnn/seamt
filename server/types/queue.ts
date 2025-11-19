export interface GenerateCourseMessage {
	type: "generate_course";
	topic: string;
	courseId: string;
	userId: string;
}

export interface TrackErrorMessage {
	type: "track_error";
	error: string;
}

export type QueueMessage = GenerateCourseMessage | TrackErrorMessage;
