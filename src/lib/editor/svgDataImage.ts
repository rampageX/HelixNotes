/**
 * SVG data URLs are safe only in an image context, never as navigable links
 * or inline DOM. Keep the original URI for Markdown round-tripping.
 */
export function isSvgDataImage(source: string): boolean {
  const match = /^data:image\/svg\+xml(?:;charset=utf-8)?(;base64)?,(.+)$/i.exec(source);
  if (!match) return false;
  const payload = match[2];
  if (match[1]) return /^[A-Za-z0-9+/]+={0,2}$/.test(payload) && payload.length % 4 !== 1;
  // Require a URI-encoded payload, not literal markup or whitespace.
  return !/[\s<>]/.test(payload) && !/%(?![0-9a-f]{2})/i.test(payload);
}
