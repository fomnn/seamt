import { migrate } from "drizzle-orm/postgres-js/migrator";
import db from "../db";

export default defineNitroPlugin(async () => {
  // Hanya jalankan migrasi saat startup di Production
  if (process.env.NODE_ENV === "production") {
    try {
      console.log("⏳ Running database migrations...");
      await migrate(db, { migrationsFolder: "./migrations" });
      console.log("✅ Migrations completed!");
    }
    catch (error) {
      console.error("❌ Migration failed:", error);
    }
  }
});
