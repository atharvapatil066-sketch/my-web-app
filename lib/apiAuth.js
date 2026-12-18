import { createClient } from "@supabase/supabase-js";

/**
 * Verifies the Bearer token sent from the frontend and returns:
 * - supabase: a scoped client acting as that authenticated user (so RLS still applies!)
 * - user: the verified Google/Supabase user object
 * - adminRecord: row from admin_allowlist if they are Faculty or Super Admin
 */
export async function authenticateRequest(request) {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.replace("Bearer ", "").trim()
    : null;

  if (!token) {
    return { error: "Missing Authorization Bearer token", status: 401 };
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      global: {
        headers: { Authorization: `Bearer ${token}` },
      },
    }
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return { error: "Invalid or expired session token", status: 401 };
  }

  // Check if user is in admin_allowlist (Faculty or Super Admin)
  const { data: adminRecord } = await supabase
    .from("admin_allowlist")
    .select("email, role, department_code")
    .ilike("email", user.email)
    .maybeSingle();

  return {
    supabase,
    user,
    adminRecord: adminRecord || null,
    isSuperAdmin: Boolean(adminRecord?.role?.toLowerCase().includes("super admin")),
    isFacultyOrAdmin: Boolean(adminRecord),
  };
}
