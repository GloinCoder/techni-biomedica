import "server-only";

import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import type { UserProfile } from "@/lib/auth/types";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export type AdminContext = {
  profile: UserProfile;
  supabase: SupabaseClient;
};

async function loadAdmin(): Promise<AdminContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, full_name, organization, role, username, segment, phone")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "admin") {
    return null;
  }

  return {
    supabase,
    profile: {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      organization: profile.organization,
      role: "admin",
      username: profile.username,
      segment:
        profile.segment === "Clinica_Sanatorio" ||
        profile.segment === "Centro_Imagenes" ||
        profile.segment === "Odontologia" ||
        profile.segment === "Veterinaria" ||
        profile.segment === "Hospital_Publico" ||
        profile.segment === "Profesional_Independiente"
          ? profile.segment
          : null,
      phone: profile.phone,
    },
  };
}

/** Para Route Handlers: 401 si no hay sesión, 403 si no es admin. */
export async function requireAdmin(): Promise<
  AdminContext | { error: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      error: NextResponse.json(
        { error: "Servicio no configurado." },
        { status: 503 },
      ),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      error: NextResponse.json({ error: "No autenticado." }, { status: 401 }),
    };
  }

  const ctx = await loadAdmin();
  if (!ctx) {
    return {
      error: NextResponse.json(
        { error: "Acceso exclusivo para administración." },
        { status: 403 },
      ),
    };
  }

  return ctx;
}

/** Para páginas/layouts: redirige a login o portal. */
export async function requireAdminPage(
  nextPath = "/comercial",
): Promise<AdminContext> {
  if (!isSupabaseConfigured()) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  const ctx = await loadAdmin();
  if (!ctx) {
    redirect("/portal");
  }

  return ctx;
}

export function isAdminError(
  value: AdminContext | { error: NextResponse },
): value is { error: NextResponse } {
  return "error" in value;
}
