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
      SELECT id, fir_no, criminal_id, crime, address, gender, crime_date, aadhaar, image_url, created_at 
      FROM firs 
      WHERE id = ${id}
    `;

    if (firs.length === 0) {
      return NextResponse.json({ message: "FIR not found" }, { status: 404 });
    }

    return NextResponse.json(firs[0]);
  } catch (error) {
    console.error("Get FIR error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { crime, address, gender, crime_date, aadhaar, image_url } = body;

    const result = await sql`
      UPDATE firs 
      SET crime = COALESCE(${crime}, crime),
          address = COALESCE(${address}, address),
          gender = COALESCE(${gender}, gender),
          crime_date = COALESCE(${crime_date}, crime_date),
          aadhaar = COALESCE(${aadhaar}, aadhaar),
          image_url = COALESCE(${image_url}, image_url)
      WHERE id = ${id}
      RETURNING *
    `;

    if (result.length === 0) {
      return NextResponse.json({ message: "FIR not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Update FIR error:", error);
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

    const { id } = await params;

    const result = await sql`
      DELETE FROM firs WHERE id = ${id} RETURNING id
    `;

    if (result.length === 0) {
      return NextResponse.json({ message: "FIR not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "FIR deleted successfully" });
  } catch (error) {
    console.error("Delete FIR error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
