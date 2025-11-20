import * as schema from "@@/server/db/schema";
import { drizzle } from "drizzle-orm/d1";
import { H3Event } from "h3";

export function getDb(source: H3Event | D1Database) {
	const d1 = source instanceof H3Event ? source.context.cloudflare.env.DB : source;
	return drizzle(d1, { schema });
}
