import { H3Event } from "#imports"
import { drizzle } from "drizzle-orm/d1"

import { relations } from "../db/schema"

export function useDatabase(d1: D1Database | H3Event) {
  if (d1 instanceof H3Event) {
    return drizzle(d1.context.cloudflare.env.DB, { relations })
  }
  return drizzle(d1, { relations })
}

export type Database = ReturnType<typeof useDatabase>
