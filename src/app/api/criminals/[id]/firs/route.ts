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

    const { id } = await params;

    const firs = await sql`
      SELECT id, fir_no, crime, address, crime_date, created_at 
      FROM firs 
      WHERE criminal_id = ${id}
      ORDER BY created_at DESC
    `;

    return NextResponse.json(firs);
  } catch (error) {
    console.error("Get criminal FIRs error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
