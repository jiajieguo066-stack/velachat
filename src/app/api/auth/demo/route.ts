import { NextResponse } from "next/server";
import { createSession, demoUserId, SESSION_COOKIE } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { cookieOptions, errorResponse } from "@/lib/http";

export async function POST() {
  try {
    getDb();
    const userId = demoUserId();
    const session = createSession(userId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, session.token, cookieOptions(session.expires));
    return res;
  } catch (err) {
    return errorResponse(err);
  }
}
