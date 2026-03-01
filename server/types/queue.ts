export interface GenerateCourseMessage {
	type: "generate_course";
	topic: string;
	courseId: string;
	userId: string;
}

export type QueueMessage = GenerateCourseMessage
