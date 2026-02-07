import { randomUUID } from "node:crypto";
import { cheatsheetAvailabilityTable, courseAvailabilityTable } from "~~/server/db/schema";
import { GenerationBodySchema } from "~~/shared/validations/course-creation";
import db from "../db";
import { createResourceCreationJob } from "../queues/resource-creation";

export default defineEventHandler(async (event) => {
  const { topic, type } = await readValidatedBody(event, GenerationBodySchema.parse);
  const { user } = await requireUserSession(event);

  if (type === "course") {
    const courseId = randomUUID();
    await createResourceCreationJob({
      resourceId: courseId,
      topic,
      type,
      userId: user.id,
    });
    console.log("send to queue");
    await db.insert(courseAvailabilityTable).values({
      id: randomUUID(),
      courseId,
      status: "in_progress",
      topic,
      userId: user.id,
    });
  }
  else if (type === "cheatsheet") {
    const cheatsheetId = randomUUID();
    await createResourceCreationJob({
      resourceId: cheatsheetId,
      topic,
      type,
      userId: user.id,
    });
    console.log("send to queue");
    await db.insert(cheatsheetAvailabilityTable).values({
      id: randomUUID(),
      cheatsheetId,
      status: "in_progress",
      topic,
      userId: user.id,
    });
  }
  else {
    return;
  }

  return null;
});
