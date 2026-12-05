import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest } from "next/server";
import { requestOrigin } from "./lib/request-origin";
const localize = createMiddleware(routing);
export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  const origin = requestOrigin(headers, request.url);
  // Overwrite this header so clients cannot supply a different canonical URL.
  headers.set(
    "x-substudio-page-url",
    `${origin}${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  return localize(new NextRequest(request, { headers }));
}
export const config = { matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"] };
