import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "./auth";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(err: unknown) {
  const status = (err as { status?: number }).status || 400;
  const message = err instanceof Error ? err.message : "Request failed";
  return json({ error: message }, status);
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const err = new Error("Authentication required");
    (err as Error & { status: number }).status = 401;
    throw err;
  }
  return user;
}

export function cookieOptions(expires: string) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.COOKIE_SECURE === "1",
    expires: new Date(expires),
  };
}
