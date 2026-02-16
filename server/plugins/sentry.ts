import * as Sentry from "@sentry/node"

Sentry.init({
  dsn: process.env.SENTRY_DSN,
})

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("error", (error) => {
    Sentry.captureException(error)
  })
})
