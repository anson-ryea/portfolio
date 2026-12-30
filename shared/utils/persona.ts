export function isAudryeHostname(host?: string | null): boolean {
  if (!host) return false;
  const hostname = host.toLowerCase().split(":")[0] ?? "";
  return hostname.startsWith("audrye.");
}
