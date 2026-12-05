import { CACHED_FUNCTION_NAMES } from "../constants/cache"
import { invalidateCachedFunction } from "./cache"

/**
 * Drop every cache entry that can expose a course's content: the course row,
 * its chapter list, and the per-chapter detail/subchapter/quiz entries.
 */
export async function invalidateCourseCaches(courseId: string, chapterIds: string[] = []) {
  await Promise.all([
    invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE, courseId),
    invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE_CHAPTERS, courseId),
    ...chapterIds.flatMap((chapterId) => [
      invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE_CHAPTER, chapterId),
      invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE_CHAPTER_SUBCHAPTERS, chapterId),
      invalidateCachedFunction(CACHED_FUNCTION_NAMES.COURSE_CHAPTER_QUIZZES, chapterId),
    ]),
  ])
}
