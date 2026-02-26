import type { H3Event } from "h3"

export function getValidatedRouterParamsByNames<T extends string>(
  event: H3Event,
  ...paramNames: T[]
) {
  const params: Record<T, string> = {} as Record<T, string>

  for (const paramName of paramNames) {
    const paramName2 = getRouterParam(event, paramName)

    if (!paramName2) {
      throw createError({
        statusCode: 400,
        statusMessage: "Bad Request",
        message: `Parameter ${paramName} is not found`,
      })
    }
    params[paramName] = paramName2
  }

  return params
}
