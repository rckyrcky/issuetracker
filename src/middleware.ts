import { NextRequest, NextResponse } from "next/server";
import { EnvObject } from "./lib/utils/env";

const apiRoutes = ["/api"];
const privateRoutes = [
  "/home",
  "/issues",
  "/notifications",
  "/profile",
  "/projects",
  "/trash",
];

export async function middleware(req: NextRequest) {
  const pathName = req.nextUrl.pathname;
  const isApiRoute = apiRoutes.some((m) => pathName.startsWith(m));
  const isPrivateRoute = privateRoutes.some((m) => pathName.startsWith(m));
  const isPublicRoute = pathName === "/";

  if (isApiRoute) {
    const acc = req.headers.get("accept") ?? "";
    if (acc.includes("text/html")) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  const accessToken = req.cookies.get("accessToken")?.value;

  if (isPrivateRoute && !accessToken) {
    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.set("message", "Please login first", {
      httpOnly: true,
      secure: EnvObject.appStatus === "production",
      maxAge: 5,
      path: "/",
      sameSite: "strict",
    });

    return res;
  }

  if (isPublicRoute && accessToken) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.well-known|_next|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
  runtime: "nodejs",
};
