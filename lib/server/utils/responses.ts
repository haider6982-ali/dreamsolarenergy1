export type ActionResult<T = undefined> = T extends undefined
  ? { success: true } | { success: false; error: string }
  : { success: true; data: T } | { success: false; error: string };

export function ok(): { success: true };
export function ok<T>(data: T): { success: true; data: T };
export function ok<T>(data?: T) {
  return data === undefined ? { success: true } : { success: true, data };
}

export function fail(error: unknown, fallback = "Operation failed"): {
  success: false;
  error: string;
} {
  return {
    success: false,
    error: getErrorMessage(error, fallback),
  };
}

export function getErrorMessage(error: unknown, fallback = "Unexpected error"): string {
  if (typeof error === "string" && error.trim()) return error;
  if (error instanceof Error && error.message) return error.message;
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}
