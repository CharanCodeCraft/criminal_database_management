import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const [criminalsCount] = await sql`SELECT COUNT(*) as count FROM criminals`;
    const [firsCount] = await sql`SELECT COUNT(*) as count FROM firs`;
    const [recentFirsCount] = await sql`
      SELECT COUNT(*) as count FROM firs 
      WHERE created_at > NOW() - INTERVAL '7 days'
    `;

    let operatorsCount = 0;
    
    // Only count operators if user is ADMIN
    if (session.role === "ADMIN") {
      const [result] = await sql`
        SELECT COUNT(*) as count FROM users WHERE role = 'OPERATOR'
      `;
      operatorsCount = parseInt(result.count);
    }

    return NextResponse.json({
      totalCriminals: parseInt(criminalsCount.count),
      totalFirs: parseInt(firsCount.count),
      totalOperators: operatorsCount,
      recentFirs: parseInt(recentFirsCount.count),
    });
  } catch (error) {
    console.error("Get stats error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
