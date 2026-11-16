import { NextResponse, type NextRequest } from "next/server";

export const SESSION_COOKIE = "garden_session";

// Optimistic check only: a missing cookie means "not signed in". At "/" that shows the landing page
// (the address stays "/"); anywhere else it sends people to the login page. A present but expired
// cookie is caught by the API (401) and handled in the page.
export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    if (request.nextUrl.pathname === "/") {
      return NextResponse.rewrite(new URL("/welcome", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|login|register|welcome|forgot-password|reset-password|_next/static|_next/image|.*\\..*).*)"],
};
