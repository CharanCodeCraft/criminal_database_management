import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession, hashPassword } from "@/lib/auth";

// GET /api/operators - Already exists
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const operators = await sql`
      SELECT id, username, display_name, image_url, created_at 
      FROM users 
      WHERE role = 'OPERATOR'
      ORDER BY created_at DESC
    `;

    return NextResponse.json(operators);
  } catch (error) {
    console.error("Get operators error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/operators - Create new operator
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { username, password, display_name } = body;

    if (!username || !password || !display_name) {
      return NextResponse.json(
        { message: "Username, password, and display name are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Hash password
    const password_hash = await hashPassword(password);

    // Create operator
    const result = await sql`
      INSERT INTO users (username, password_hash, role, display_name)
      VALUES (${username}, ${password_hash}, 'OPERATOR', ${display_name})
      RETURNING id, username, display_name, role, created_at
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error: any) {
    console.error("Create operator error:", error);
    if (error.message?.includes("duplicate key")) {
      return NextResponse.json(
        { message: "Username already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
