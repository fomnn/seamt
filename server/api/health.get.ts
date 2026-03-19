export default defineEventHandler(() => {
  console.log("Health check")
  console.log("Environment: ", import.meta.dev ? "development" : "production")
  return "OK"
})
