/** True when a request came from one of our own pages, not another website. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return !!origin && URL.canParse(origin) && new URL(origin).host === host;
}
