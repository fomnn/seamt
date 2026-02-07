import db from "~~/server/db";

export default defineEventHandler(async (_event) => {
  const cheatsheets = await db.query.cheatsheetsTable.findMany();

  return cheatsheets;
});
