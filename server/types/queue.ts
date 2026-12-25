export interface GenerateCourseMessage {
  type: "generate_course"
  topic: string
  courseId: string
  userId: string
  visibility: "public" | "private"
}

export interface GenerateCourseChapterMessage {
  type: "generate_course_chapter"
  courseId: string
  order: number
  userId: string
  visibility: "public" | "private"
}

export interface GenerateCheatsheetMessage {
  type: "generate_cheatsheet"
  topic: string
  cheatsheetId: string
  userId: string
  visibility: "public" | "private"
  sourceCourseId?: string
}

export interface GenerateCheatsheetSectionMessage {
  type: "generate_cheatsheet_section"
  cheatsheetId: string
  order: number
}

export type QueueMessage =
  | GenerateCourseMessage
  | GenerateCourseChapterMessage
  | GenerateCheatsheetMessage
  | GenerateCheatsheetSectionMessage

export type QueueDispatcher = (message: QueueMessage) => Promise<void>
