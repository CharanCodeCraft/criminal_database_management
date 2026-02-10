import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Await params first
    const { id } = await params;

    const criminals = await sql`
      SELECT id, criminal_no, name, alias, gender, address, aadhaar, image_url, created_at 
      FROM criminals 
      WHERE id = ${id}
    `;

    if (criminals.length === 0) {
      return NextResponse.json(
        { message: "Criminal not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(criminals[0]);
  } catch (error) {
    console.error("Get criminal error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Await params first
    const { id } = await params;

    const result = await sql`
      DELETE FROM criminals WHERE id = ${id} RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json(
        { message: "Criminal not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Criminal deleted successfully" });
  } catch (error) {
    console.error("Delete criminal error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
