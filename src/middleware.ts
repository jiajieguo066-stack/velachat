import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { brand } from "../brand.config";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/app")) {
    const token = req.cookies.get(`${brand.cookiePrefix}_session`)?.value;
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }
  const res = NextResponse.next();
  const lang = req.nextUrl.searchParams.get("lang");
  if (lang && (brand.locales as readonly string[]).includes(lang)) {
    res.cookies.set(`${brand.cookiePrefix}_locale`, lang, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return res;
}

export const config = {
  matcher: ["/app/:path*", "/((?!_next/static|_next/image|favicon.ico|widget.js).*)"],
};
