import type { Segment } from "@/lib/auth/schemas";

export type ProfileRole = "client" | "admin";

export type UserProfile = {
  id: string;
  email: string;
  fullName: string;
  organization: string | null;
  role: ProfileRole;
  username: string | null;
  segment: Segment | null;
  phone: string | null;
};
