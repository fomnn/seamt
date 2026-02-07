export type ChapterStatus = "completed" | "in-progress" | "locked";

export interface Chapter {
  id: number;
  slug: string;
  title: string;
  description: string;
  duration: string;
  status: ChapterStatus;
}
