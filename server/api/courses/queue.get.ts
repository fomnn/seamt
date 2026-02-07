import db from "~~/server/db";

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event);

  const coursesAvailability = await db.query.courseAvailabilityTable.findMany({

    where: {
      userId: session.user.id,
      OR: [
        {
          status: "in_progress",
        },
        {
          status: "generated",
          createdAt: {
            gte: new Date(Date.now() - 1000 * 60 * 60 * 24),
          },
        },
      ],
    },
  });

  return coursesAvailability;
});
