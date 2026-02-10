"use server";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const sql = neon(process.env.DATABASE_URL);

// Test connection
(async () => {
  try {
    const result = await sql`SELECT NOW() as time`;
    console.log("✅ Database connected successfully at:", result[0].time);
  } catch (error: any) {
    console.error("❌ Database connection failed:", error.message);
  }
})();

export { sql };
export default sql;
