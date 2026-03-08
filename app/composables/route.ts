import type { RouteNamedMapI18n } from "vue-router/auto-routes"

export function useTypedLocaleRoute<T extends keyof RouteNamedMapI18n>(_t: T) {
  const route = useRoute()

  return {
    ...route,
    params: route.params as RouteNamedMapI18n[typeof _t]["params"],
  }
}

export function useCurrentUnLocaleRouteName() {
  const route = useRoute()
  const routeBaseName = useRouteBaseName()
  
  return routeBaseName(route.name)
}
