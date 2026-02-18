import * as Sentry from "@sentry/node"

export default defineNitroPlugin((nitroApp) => {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
  })
  nitroApp.hooks.hook("error", (error) => {
    Sentry.captureException(error)
  })
})
