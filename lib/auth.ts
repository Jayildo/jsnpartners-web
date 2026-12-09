import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export type AdminContext = {
  supabase: Awaited<ReturnType<typeof createSessionClient>>;
  email: string;
};

/** For admin pages: redirects to the login screen unless the visitor is a registered admin. */
export const requireAdmin = cache(async function requireAdmin(): Promise<AdminContext> {
  if (!isSupabaseConfigured) redirect("/admin/login?e=config");
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?e=forbidden");
  return { supabase, email: data.user.email ?? "" };
});

/** For server actions: same check, but throws instead of redirecting mid-mutation. */
export async function assertAdmin(): Promise<AdminContext> {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured");
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not signed in");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) throw new Error("Not an admin");
  return { supabase, email: data.user.email ?? "" };
}
