/**
 * Shared Nitro handler for streaming cached, persona-scoped CV PDFs from Vercel Blob.
 */
import { get, type GetBlobResult } from "@vercel/blob";
import { createError, getRequestHeader, getRequestHost, setResponseHeader, type H3Event } from "h3";

const ROBOTS_NOINDEX = "noindex, nofollow, noarchive, nosnippet";

export type CvPdfLocale = "en" | "sv";

function resolveBlobPath(isAudrye: boolean, locale: CvPdfLocale): string {
  const base = isAudrye ? "cv/cv_audrye" : "cv/cv";
  return locale === "sv" ? `${base}-sv.pdf` : `${base}.pdf`;
}

export async function serveCvPdf(event: H3Event, locale: CvPdfLocale) {
  const host = getRequestHost(event, { xForwardedHost: true });
  const isAudrye = isAudryeHostname(host);

  if (isAudrye) {
    setResponseHeader(event, "X-Robots-Tag", ROBOTS_NOINDEX);
  }

  const ifNoneMatch = getRequestHeader(event, "if-none-match") ?? undefined;
  const primaryPath = resolveBlobPath(isAudrye, locale);

  let result: GetBlobResult | null;
  try {
    result = await get(primaryPath, { access: "public", ifNoneMatch });
    // Fall back to English PDF if the localised blob is not yet uploaded
    if (!result && locale !== "en") {
      result = await get(resolveBlobPath(isAudrye, "en"), { access: "public", ifNoneMatch });
    }
  } catch {
    throw createError({
      statusCode: 503,
      statusMessage: "CV unavailable",
    });
  }

  if (!result) {
    throw createError({
      statusCode: 404,
      statusMessage: "CV not found",
    });
  }

  const headers = new Headers({
    "Content-Disposition": 'inline; filename="cv.pdf"',
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=60, must-revalidate",
    "Vercel-CDN-Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
    Vary: "Host",
  });

  if (result.blob.etag) {
    headers.set("ETag", result.blob.etag);
  }

  if (isAudrye) {
    headers.set("X-Robots-Tag", ROBOTS_NOINDEX);
  }

  if (result.statusCode === 304) {
    return new Response(null, { status: 304, headers });
  }

  headers.set("Content-Type", result.blob.contentType || "application/pdf");
  headers.set("Content-Length", String(result.blob.size));

  return new Response(result.stream, {
    status: 200,
    headers,
  });
}
