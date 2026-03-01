export interface GenerateCourseMessage {
  type: "generate_course"
  topic: string
  courseId: string
  userId: string
  visibility: "public" | "private"
}

export interface GenerateCheatsheetMessage {
  type: "generate_cheatsheet"
  topic: string
  cheatsheetId: string
  userId: string
  visibility: "public" | "private"
}

export type QueueMessage = GenerateCourseMessage | GenerateCheatsheetMessage
