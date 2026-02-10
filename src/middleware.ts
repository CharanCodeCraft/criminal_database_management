import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const userId = request.cookies.get("user_id")?.value;
  const userRole = request.cookies.get("user_role")?.value;
  const isAuthPage = request.nextUrl.pathname === "/";
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
  const isOperatorsPage = request.nextUrl.pathname.startsWith("/dashboard/operators");

  // Redirect to login if accessing dashboard without session
  if (isDashboard && !userId) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Redirect to dashboard if accessing login with active session
  if (isAuthPage && userId) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Block operators from accessing operators management page
  if (isOperatorsPage && userRole === "OPERATOR") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/dashboard/:path*"],
};
