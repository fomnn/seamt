import { CACHED_FUNCTION_NAMES } from "../constants/cache"

async function invalidate(key: string) {
  await useStorage("cache").removeItem(key)
}

// export async function invalidateCachedHandler(handlerType: CACHED_HANDLER_NAMES, key: string) {
//   const handlerCacheGroup = "nitro:handlers"

//   const handlerCacheKey = `${handlerCacheGroup}:${handlerType}:${key}.json`

//   await invalidate(handlerCacheKey)
// }

export async function invalidateCachedFunction(functionName: CACHED_FUNCTION_NAMES, key: string) {
  const functionCacheGroup = "nitro:functions"

  const functionCacheKey = `${functionCacheGroup}:${functionName}:${key}.json`

  await invalidate(functionCacheKey)
}
