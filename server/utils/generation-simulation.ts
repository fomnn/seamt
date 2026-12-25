import { eq } from "drizzle-orm"

// oxlint-disable no-await-in-loop
import type { QueueMessage } from "../types/queue"
import type { GeneratedCourse } from "./ai"
import type { GeneratedCheatsheet, GeneratedSubChapter } from "./ai/types"
import type { Database } from "./db"

import { courseAvailabilityTable, courseGenerationChaptersTable, coursesTable } from "../db/schema"
import { insertGeneratedCheatsheetDataToDb } from "./ai/helpers/cheatsheet-creation/insert-generated-cheatsheet-data-to-db"
import { buildCourseInsert } from "./ai/helpers/course-creation/build-course-insert"
import { insertGeneratedChapterDataToDb } from "./ai/helpers/course-creation/insert-generated-chapter-data-to-db"

export function simulateResourceCreationForDev(db: Database, message: QueueMessage) {
  console.info(`Simulated resource creation for ${message.type}`)

  setTimeout(async () => {
    try {
      switch (message.type) {
        case "generate_course": {
          const data = createDummyCourse()
          const courseDataToInsert = buildCourseInsert({
            courseId: message.courseId,
            userId: message.userId,
            course: data.course,
          })
          const generationChapters = data.chapters.map((chapter) => ({
            id: crypto.randomUUID(),
            courseId: message.courseId,
            order: chapter.order,
            title: chapter.title,
            status: "in_progress" as const,
          }))

          await db.batch([
            db.delete(coursesTable).where(eq(coursesTable.id, message.courseId)),
            db.insert(coursesTable).values({
              ...courseDataToInsert,
              isPublic: message.visibility === "public",
              publishedAt: new Date(),
            }),
            ...generationChapters.map((chapter) =>
              db.insert(courseGenerationChaptersTable).values(chapter),
            ),
          ])

          for (const [index, chapter] of data.chapters.entries()) {
            await insertGeneratedChapterDataToDb({
              chapterId: generationChapters[index]!.id,
              courseId: message.courseId,
              chapter,
              db,
            })
          }

          await db
            .update(courseAvailabilityTable)
            .set({ status: "generated", errorMessage: null })
            .where(eq(courseAvailabilityTable.courseId, message.courseId))

          console.log("Dummy course inserted")
          break
        }
        case "generate_cheatsheet": {
          await insertGeneratedCheatsheetDataToDb({
            cheatsheetId: message.cheatsheetId,
            userId: message.userId,
            data: createDummyCheatsheet(),
            db,
            visibility: message.visibility,
            sourceCourseId: message.sourceCourseId,
          })

          console.log("Dummy cheatsheet inserted")
          break
        }
      }
    } catch (error) {
      console.error("Simulated resource creation failed", error)
    }
  }, 10_000)
}

function createDummyCourse(): GeneratedCourse {
  const uuid = crypto.randomUUID()

  return {
    course: {
      topic: `Dummy Topic ${uuid}`,
      description: "Dummy Description",
    },
    chapters: Array.from({ length: 3 }, (_, i) => ({
      order: i + 1,
      description: `Dummy description for chapter ${i + 1}`,
      title: `Dummy title for chapter ${i + 1}`,
      subChapters: Array.from(
        { length: 2 },
        (__, j) =>
          <GeneratedSubChapter>{
            title: `Dummy title for subchapter ${j + 1}`,
            content: `Dummy content for subchapter ${j + 1}`,
          },
      ),
      quizzes: [
        {
          question: "Dummy question",
          options: ["Dummy option 1", "Dummy option 2", "Dummy option 3", "Dummy option 4"],
          answer: "Dummy option 1",
          explanation: "Dummy explanation",
        },
      ],
    })),
  }
}

function createDummyCheatsheet(): GeneratedCheatsheet {
  const uuid = crypto.randomUUID()

  return {
    cheatsheet: {
      title: `Dummy Cheatsheet ${uuid}`,
      description: "Dummy Description",
    },
    sections: Array.from({ length: 2 }, (_, i) => ({
      order: i + 1,
      title: `Dummy section ${i + 1}`,
      description: `Dummy section description ${i + 1}`,
      entries: Array.from({ length: 3 }, (__, j) => ({
        order: j + 1,
        title: `Dummy entry ${j + 1}`,
        content: `Dummy content for entry ${j + 1}`,
      })),
    })),
  }
}
