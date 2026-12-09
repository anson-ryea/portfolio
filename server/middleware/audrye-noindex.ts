import { getRequestHost, setResponseHeader } from "h3";

function isAudryeHostname(host: string): boolean {
  const hostname = host.toLowerCase().split(":")[0] ?? "";
  return hostname.startsWith("audrye.");
}

export default defineEventHandler((event) => {
  const host = getRequestHost(event, { xForwardedHost: true });
  if (!isAudryeHostname(host)) return;

  // Let crawlers receive this header instead of blocking via robots.txt so search engines
  // honour `noindex` strictly and drop the URL completely (never showing a URL-only stub).
  setResponseHeader(event, "X-Robots-Tag", "noindex, nofollow, noarchive, nosnippet");
});
