/**
 * Allows only safe http/https URLs for user-provided links.
 * Blocks javascript:, data:, vbscript:, and other dangerous URI schemes (XSS protection).
 */
export function safeUrl(raw?: string | null): string {
  if (!raw) return '#';
  const trimmed = raw.trim();
  if (!trimmed) return '#';
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '#';
  } catch {
    return '#';
  }
}
