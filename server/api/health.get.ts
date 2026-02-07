import db from "../db";

export default defineEventHandler(async (_event) => {
  const users = await db.query.usersTable.findMany({
    limit: 10,
  });

  return users;
});
