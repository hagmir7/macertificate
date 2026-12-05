// Forwarded headers must be supplied by the hosting proxy, as with Next.js itself.
export function requestOrigin(
  headers: Pick<Headers, "get">,
  fallback = "http://localhost:3000",
) {
  const host = (headers.get("x-forwarded-host") || headers.get("host"))
    ?.split(",")[0]
    .trim();
  const protocol =
    headers.get("x-forwarded-proto")?.split(",")[0].trim() ||
    new URL(fallback).protocol.replace(":", "");
  if (host && /^(https?)$/.test(protocol) && !/[\s/@\\?#]/.test(host)) {
    try {
      return new URL(`${protocol}://${host}`).origin;
    } catch {
      /* Use the configured fallback. */
    }
  }
  return new URL(fallback).origin;
}
