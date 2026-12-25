import { CACHED_FUNCTION_NAMES } from "../constants/cache"
import { invalidateCachedFunction } from "./cache"

export async function invalidateCheatsheetCache(cheatsheetId: string) {
  await invalidateCachedFunction(CACHED_FUNCTION_NAMES.CHEATSHEET, cheatsheetId)
}
