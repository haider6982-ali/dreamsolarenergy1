import { createClient } from "@/lib/supabase/server";

/**
 * Ensures the caller holds an authenticated Supabase session whenever Supabase
 * Auth environment variables are configured. Returns null if authorized, or an
 * error message if unauthorized.
 */
export async function verifyAdminSession(): Promise<string | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Match middleware behavior for local dev without Supabase keys
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return "Unauthorized: Admin login required.";
    }

    return null;
  } catch {
    return "Unauthorized: Could not verify admin session.";
  }
}
