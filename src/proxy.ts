import { SESSION_COOKIE_NAME } from "@/lib/auth-constants";
import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Optimistic redirect only: real cryptographic verification and owner email
  // enforcement happen inside server-only requireAdminPage() / requireAdminAction().
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!request.cookies.has(SESSION_COOKIE_NAME)) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
}

export const middleware = proxy;

export const config = {
  matcher: ["/", "/admin", "/admin/:path*"],
};
