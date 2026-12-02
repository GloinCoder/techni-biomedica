/**
 * Previene Open Redirects: solo permite paths relativos internos que empiezan con `/`
 * y no con `//` (protocol-relative).
 */
export function getSafeRedirectPath(
  candidate: string | null | undefined,
  fallback = "/",
): string {
  if (!candidate) {
    return fallback;
  }

  const trimmed = candidate.trim();

  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  if (
    trimmed.includes("://") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return fallback;
  }

  return trimmed;
}
