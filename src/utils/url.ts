/** Returns the URL only when it is an absolute https URL, otherwise undefined. */
export const safeHttpsUrl = (
  url: string | null | undefined,
): string | undefined => (url?.startsWith("https://") ? url : undefined);

/** External image URLs must be https (project rule for `<img src>`). */
export const safeImageUrl = safeHttpsUrl;

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
]);

/**
 * Extracts a valid 11-character YouTube video id from a watch, short or embed
 * URL. Returns null for anything else, so callers never interpolate an
 * unvalidated string into an iframe `src`.
 */
export const youtubeEmbedId = (
  url: string | null | undefined,
): string | null => {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;

  let candidate: string | null = null;
  if (parsed.hostname === "youtu.be") {
    candidate = parsed.pathname.slice(1);
  } else if (YOUTUBE_HOSTS.has(parsed.hostname)) {
    candidate = parsed.pathname.startsWith("/embed/")
      ? parsed.pathname.slice("/embed/".length)
      : parsed.searchParams.get("v");
  }
  return candidate && YOUTUBE_ID.test(candidate) ? candidate : null;
};
