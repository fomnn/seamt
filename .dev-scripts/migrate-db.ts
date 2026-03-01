import { exec } from "child_process"
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "fs"
import { promisify } from "util"

const execPromise = promisify(exec)

const SOURCE = "./server/db/migrations"
const TARGET = "./d1-migrations"

const args = process.argv.slice(2)

const isRemote = args.includes("--remote")

try {
  // Setup
  console.log("📁 Preparing migrations...")
  if (existsSync(TARGET)) rmSync(TARGET, { recursive: true, force: true })
  mkdirSync(TARGET)

  // Copy files
  const folders = readdirSync(SOURCE)
  folders.forEach((folder) => {
    const sql = readFileSync(`${SOURCE}/${folder}/migration.sql`, "utf-8")
    writeFileSync(`${TARGET}/${folder}.sql`, sql)
    console.log(`  ✅ ${folder}.sql`)
  })

  // Run migration
  console.log(`\n🚀 Running migrations to ${isRemote ? "remote" : "local"}, please wait...`)
  const { stderr } = await execPromise(
    `wrangler d1 migrations apply seamt --${isRemote ? "remote" : "local"}`,
  )
  if (stderr) console.warn("⚠️  Warnings:", stderr)

  console.log("✅ Migration successful!")
} catch (error) {
  if (error instanceof Error) {
    console.error("\n❌ Error:", error.message)
    process.exit(1)
  }
} finally {
  // Cleanup
  console.log("\n🧹 Cleaning up...")
  if (existsSync(TARGET)) {
    rmSync(TARGET, { recursive: true, force: true })
  }
}
