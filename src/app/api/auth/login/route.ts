import { NextResponse } from "next/server";
import { createSession, login, SESSION_COOKIE } from "@/lib/auth";
import { cookieOptions, errorResponse } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const userId = login(body.email || "", body.password || "");
    const session = createSession(userId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, session.token, cookieOptions(session.expires));
    return res;
  } catch (err) {
    return errorResponse(err);
  }
}
