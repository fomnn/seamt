export default defineEventHandler(async (event) => {
	const db = getDb(event);

	const cheatsheets = await db.query.cheatsheetsTable.findMany();

	return cheatsheets;
});
