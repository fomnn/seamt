import { drizzle } from "drizzle-orm/node-postgres";
import { relations } from "./schema";

const runtimeConfig = useRuntimeConfig();

const db = drizzle(runtimeConfig.databaseUrl, {
  relations,
});

export default db;
