/**
 * Defense-in-depth input sanitization. Angular's template binding already
 * escapes interpolated values (preventing XSS by default), but user-supplied
 * free-text fields (e.g. requester name) are still trimmed and stripped of
 * angle brackets before being stored, so no raw HTML/script markup ever
 * enters application state — protecting any future context (exports,
 * notifications, printing) that might render this text outside Angular's
 * template sanitizer.
 */
export function sanitizePlainText(value: string, maxLength = 200): string {
  return value
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, maxLength);
}
