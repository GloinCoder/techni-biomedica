import "server-only";

import type { UserProfile } from "@/lib/auth/types";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type { UserProfile, ProfileRole } from "@/lib/auth/types";

export async function getCurrentUser() {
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

  return user;
}

export async function getCurrentProfile(): Promise<UserProfile | null> {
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

  if (profileError || !profile) {
    return null;
  }

  if (profile.role !== "client" && profile.role !== "admin") {
    return null;
  }

  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    organization: profile.organization,
    role: profile.role,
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
  };
}

export async function requireAdminProfile(): Promise<UserProfile | null> {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") {
    return null;
  }
  return profile;
}
