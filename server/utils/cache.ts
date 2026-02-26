import { CACHED_HANDLER_NAMES } from "../constants/cache"

async function invalidate(key: string) {
  await useStorage("cache").removeItem(key)
}

export async function invalidateCachedHandler(handlerType: CACHED_HANDLER_NAMES, key: string) {
  const handlerCacheGroup = "nitro:handlers"

  const handlerCacheKey = `${handlerCacheGroup}:${handlerType}:${key}.json`

  await invalidate(handlerCacheKey)
}

// TODO: implement
export async function invalidateCachedFunction() {}
