import { initializeDatabase } from "../lib/db"

async function main() {
  console.log("Initializing database...")

  try {
    await initializeDatabase()
    console.log("Database initialization completed successfully!")
  } catch (error) {
    console.error("Database initialization failed:", error)
    process.exit(1)
  }
}

main()
