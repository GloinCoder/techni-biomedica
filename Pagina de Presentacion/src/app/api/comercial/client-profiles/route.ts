import { NextResponse } from "next/server";
import { isAdminError, requireAdmin } from "@/lib/auth/require-admin";

export async function GET() {
  const auth = await requireAdmin();
  if (isAdminError(auth)) return auth.error;

  const { data, error } = await auth.supabase
    .from("profiles")
    .select("id, full_name, organization, email, phone, segment")
    .eq("role", "client")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("[comercial/client-profiles]", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ profiles: data ?? [] });
}
