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
  sourceCourseId?: string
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
