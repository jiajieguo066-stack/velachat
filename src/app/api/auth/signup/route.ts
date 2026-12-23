import { NextResponse } from "next/server";
import { createSession, SESSION_COOKIE, signup } from "@/lib/auth";
import { cookieOptions, errorResponse } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      password?: string;
      name?: string;
      workspaceName?: string;
    };
    const { userId } = signup({
      email: body.email || "",
      password: body.password || "",
      name: body.name || "",
      workspaceName: body.workspaceName || "My workspace",
    });
    const session = createSession(userId);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, session.token, cookieOptions(session.expires));
    return res;
  } catch (err) {
    return errorResponse(err);
  }
}
