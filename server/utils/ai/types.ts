import { ModelMessage } from "ai"

export interface CreateCourseInput {
  topic: string
  courseId: string
  userId: string
}

export interface GeneratedSubChapter {
  title: string
  content: string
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
