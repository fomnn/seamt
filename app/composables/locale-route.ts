import type { RouteLocationNamedI18n, RouteMap } from "vue-router"
import type { RouteNamedMapI18n } from "vue-router/auto-routes"

export function useTypedLocaleRoute<T extends keyof RouteNamedMapI18n>(_t: T) {
  const route = useRoute()

  return route as unknown as Omit<typeof route, "params"> & {
    params: RouteNamedMapI18n[T]["params"]
  }
}

export function useCurrentUnLocaleRouteName() {
  const route = useRoute()
  const routeBaseName = useRouteBaseName()

  return typeof route.name === "string" ? routeBaseName(route.name as keyof RouteMap) : undefined
}

export function getDynamicLocalePath<
  T extends keyof RouteNamedMapI18n,
  U extends RouteNamedMapI18n[T]["params"],
>(pathname: T, params: U): string {
  const localePath = useLocalePath()

  return localePath({ name: pathname, params } as RouteLocationNamedI18n)
}
