import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const firs = await sql`
      SELECT id, fir_no, criminal_id, crime, address, gender, crime_date, aadhaar, image_url, created_at 
      FROM firs 
      ORDER BY created_at DESC
    `;

    return NextResponse.json(firs);
  } catch (error) {
    console.error("Get FIRs error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { fir_no, criminal_id, crime, address, gender, crime_date, aadhaar, image_url } = body;

    if (!fir_no || !crime) {
      return NextResponse.json(
        { message: "FIR number and crime are required" },
        { status: 400 }
      );
    }

    const result = await sql`
      INSERT INTO firs (fir_no, criminal_id, crime, address, gender, crime_date, aadhaar, image_url)
      VALUES (${fir_no}, ${criminal_id || null}, ${crime}, ${address || null}, ${gender || null}, ${crime_date || null}, ${aadhaar || null}, ${image_url || null})
      RETURNING *
    `;

    return NextResponse.json(result[0], { status: 201 });
  } catch (error: any) {
    console.error("Create FIR error:", error);
    if (error.message?.includes("duplicate key")) {
      return NextResponse.json(
        { message: "FIR number already exists" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
