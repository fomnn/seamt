import type { ModelMessage } from "ai"

export interface CreateCourseInput {
  topic: string
  courseId: string
  userId: string
  visibility: "public" | "private"
}

export interface CreateCheatsheetInput {
  topic: string
  cheatsheetId: string
  userId: string
  visibility: "public" | "private"
}

export interface GeneratedSubChapter {
  title: string
  content: string
}

export interface GeneratedSectionEntry {
  order: number
  title: string
  content: string
}

export interface GeneratedSection {
  order: number
  title: string
  description: string
  entries: GeneratedSectionEntry[]
}

export interface GeneratedCheatsheet {
  cheatsheet: {
    title: string
    description: string
  }
  sections: GeneratedSection[]
}

export type SubChapterAttemptParams = {
  chapterTitle: string
  previousTitlesHistory: string[]
  retryInstruction: string
  lastMessages: ModelMessage[]
  attempt: number
  seenTitleSet: Set<string>
  seenContentSet: Set<string>
}

export type SubChapterAttemptSuccess = {
  success: true
  payload: [GeneratedSubChapter[], ModelMessage[]]
}

export type SubChapterAttemptFailure = {
  success: false
  messages: ModelMessage[]
  retryInstruction: string
}

export type SubChapterAttemptResult = SubChapterAttemptSuccess | SubChapterAttemptFailure
