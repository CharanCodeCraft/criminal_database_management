import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/operators/[id]
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const operators = await sql`
      SELECT id, username, display_name, image_url, created_at 
      FROM users 
      WHERE id = ${id} AND role = 'OPERATOR'
    `;

    if (operators.length === 0) {
      return NextResponse.json(
        { message: "Operator not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(operators[0]);
  } catch (error) {
    console.error("Get operator error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/operators/[id]
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;

    const result = await sql`
      DELETE FROM users 
      WHERE id = ${id} AND role = 'OPERATOR'
      RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Operator not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Operator deleted successfully" });
  } catch (error) {
    console.error("Delete operator error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
