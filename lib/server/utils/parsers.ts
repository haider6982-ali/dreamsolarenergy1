/**
 * Safely parses a JSON string into a typed record or null on malformed input.
 */
export function safeJsonParse<T = Record<string, unknown>>(raw: unknown): T | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || (!trimmed.startsWith("{") && !trimmed.startsWith("["))) {
    return null;
  }
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

/**
 * Parses a form field that may be a JSON array string or newline-delimited text
 * into a clean string array.
 */
export function parseStringList(raw: FormDataEntryValue | string | null | undefined): string[] {
  if (typeof raw !== "string") return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const parsed = safeJsonParse<unknown>(trimmed);
  if (Array.isArray(parsed)) {
    return parsed.map((item) => String(item).trim()).filter(Boolean);
  }

  return trimmed
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Reads a trimmed string field from FormData with an optional default value.
 */
export function getFormString(
  formData: FormData,
  key: string,
  fallback = ""
): string {
  const val = formData.get(key);
  if (typeof val !== "string") return fallback;
  const trimmed = val.trim();
  return trimmed || fallback;
}

/**
 * Reads a nullable trimmed string field from FormData.
 */
export function getFormNullableString(
  formData: FormData,
  key: string
): string | null {
  const val = getFormString(formData, key);
  return val ? val : null;
}

/**
 * Reads a boolean flag encoded as `"true"` in FormData.
 */
export function getFormBoolean(formData: FormData, key: string): boolean {
  return formData.get(key) === "true";
}
