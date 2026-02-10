import { cookies } from "next/headers";
import { sql } from "./db";
import bcrypt from "bcryptjs";

export interface User {
  id: string;
  username: string;
  role: string;
  display_name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, role: string) {
  const cookieStore = await cookies();
  cookieStore.set("user_id", userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  cookieStore.set("user_role", role, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<User | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id")?.value;
  const role = cookieStore.get("user_role")?.value;

  if (!userId || !role) return null;

  const users = await sql`
    SELECT id, username, role, display_name 
    FROM users 
    WHERE id = ${userId}
  `;

  return users[0] as User || null;
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete("user_id");
  cookieStore.delete("user_role");
}
