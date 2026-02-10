import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Get recent FIRs
    const recentFirs = await sql`
      SELECT id, fir_no, crime, created_at
      FROM firs
      ORDER BY created_at DESC
      LIMIT 5
    `;

    // Get recent criminals
    const recentCriminals = await sql`
      SELECT id, criminal_no, name, created_at
      FROM criminals
      ORDER BY created_at DESC
      LIMIT 5
    `;

    // Combine and format activities
    const activities = [
      ...recentFirs.map((fir: any) => ({
        id: `fir-${fir.id}`,
        type: "fir" as const,
        title: `New FIR filed - ${fir.fir_no} (${fir.crime})`,
        time: formatTime(fir.created_at),
        timestamp: new Date(fir.created_at).getTime(),
      })),
      ...recentCriminals.map((criminal: any) => ({
        id: `criminal-${criminal.id}`,
        type: "criminal" as const,
        title: `New criminal registered - ${criminal.name} (${criminal.criminal_no})`,
        time: formatTime(criminal.created_at),
        timestamp: new Date(criminal.created_at).getTime(),
      })),
    ];

    // Sort by timestamp and take top 10
    activities.sort((a, b) => b.timestamp - a.timestamp);
    const topActivities = activities.slice(0, 10).map(({ timestamp, ...rest }) => rest);

    return NextResponse.json(topActivities);
  } catch (error) {
    console.error("Get recent activity error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

function formatTime(date: string): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  return past.toLocaleDateString();
}
