import { NextResponse } from "next/server";
import { getSiteUrl, isSupabaseConfigured } from "@/lib/env";
import { getSafeRedirectPath } from "@/lib/security/redirect";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = getSafeRedirectPath(searchParams.get("next"), "/portal");
  const siteUrl = getSiteUrl();
  const base = siteUrl || origin;

  if (!code || !isSupabaseConfigured()) {
    return NextResponse.redirect(`${base}/login?error=auth_callback`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("[auth/callback] exchange error:", error.message);
    return NextResponse.redirect(`${base}/login?error=auth_callback`);
  }

  return NextResponse.redirect(`${base}${next}`);
}
