import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/criminals
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const criminals = await sql`
      SELECT id, criminal_no, name, alias, gender, address, aadhaar, image_url, created_at 
      FROM criminals 
      ORDER BY created_at DESC
    `;

    return NextResponse.json(criminals);
  } catch (error) {
    console.error("Get criminals error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/criminals
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { criminal_no, name, alias, gender, address, aadhaar, image_url } = body;

    if (!criminal_no || !name) {
      return NextResponse.json(
        { message: "Criminal number and name are required" },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO criminals (criminal_no, name, alias, gender, address, aadhaar, image_url)
      VALUES (${criminal_no}, ${name}, ${alias || null}, ${gender}, ${address || null}, ${aadhaar || null}, ${image_url || null})
      RETURNING *
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error: any) {
    console.error("Create criminal error:", error);
    if (error.message?.includes("duplicate key")) {
      return NextResponse.json(
        { message: "Criminal number already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
