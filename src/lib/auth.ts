import { createServerSupabaseClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/config";

export function isEmailAllowed(email: string | undefined): boolean {
  const allowList = (process.env.ADMIN_ALLOWED_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowList.length === 0) {
    return true;
  }
  return Boolean(email && allowList.includes(email.toLowerCase()));
}

export async function getAdminSession() {
  if (!isSupabaseConfigured()) {
    return { configured: false as const, user: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { configured: false as const, user: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isEmailAllowed(user.email)) {
    return { configured: true as const, user: null };
  }

  return { configured: true as const, user };
}
