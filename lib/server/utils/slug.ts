/**
 * Converts any title or name into a URL-safe kebab-case slug.
 * If an explicit slug is provided, it is sanitized consistently.
 */
export function resolveSlug(explicitSlug: string | null | undefined, fallbackTitle: string): string {
  const raw = (explicitSlug || "").trim() || fallbackTitle.trim();
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Generates a unique order reference number (e.g., DSE-4821).
 */
export function generateOrderNumber(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `DSE-${suffix}`;
}
