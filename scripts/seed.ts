import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const sql = neon(process.env.DATABASE_URL!);

async function seed() {
  try {
    console.log("🌱 Seeding database...");

    const adminPassword = await bcrypt.hash("admin123", 10);
    const operatorPassword = await bcrypt.hash("operator123", 10);

    // Create admin
    await sql`
      INSERT INTO users (username, password_hash, role, display_name)
      VALUES ('admin', ${adminPassword}, 'ADMIN', 'System Administrator')
      ON CONFLICT (username) DO NOTHING
    `;
    console.log("✅ Admin user created: admin / admin123");

    // Create operator
    await sql`
      INSERT INTO users (username, password_hash, role, display_name)
      VALUES ('operator', ${operatorPassword}, 'OPERATOR', 'Test Operator')
      ON CONFLICT (username) DO NOTHING
    `;
    console.log("✅ Operator user created: operator / operator123");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  }
}

seed();
