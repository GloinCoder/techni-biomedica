import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type CheckRateLimitRow = {
  allowed: boolean;
  remaining: number;
  retry_after_seconds: number;
};

export function getClientIp(request: Request): string {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip");
  if (netlifyIp?.trim()) {
    return netlifyIp.trim();
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp?.trim()) {
    return realIp.trim();
  }

  return "unknown";
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const admin = createAdminClient();

  const { data, error } = await admin.rpc("check_rate_limit", {
    p_key: key,
    p_max_requests: maxRequests,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("[rate-limit] Error al consultar check_rate_limit:", error.message);
    // Fail closed ante error de infraestructura de rate limit.
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: windowSeconds,
    };
  }

  const row = data as CheckRateLimitRow | null;

  if (!row || typeof row.allowed !== "boolean") {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: windowSeconds,
    };
  }

  return {
    allowed: row.allowed,
    remaining: Number(row.remaining ?? 0),
    retryAfterSeconds: Number(row.retry_after_seconds ?? windowSeconds),
  };
}

export function rateLimitResponse(retryAfterSeconds: number): Response {
  return Response.json(
    {
      error: "Demasiados intentos. Probá de nuevo más tarde.",
      code: "RATE_LIMITED",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(Math.max(1, Math.ceil(retryAfterSeconds))),
      },
    },
  );
}
