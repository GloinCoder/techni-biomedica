"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PasswordField } from "@/components/auth/PasswordField";

export function UpdatePasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/update-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirmPassword }),
      });

      const data = (await response.json()) as {
        error?: string;
        message?: string;
        redirectTo?: string;
      };

      if (response.status === 429) {
        setError(
          data.error ||
            "Demasiados intentos. Esperá unos minutos e intentá de nuevo.",
        );
        return;
      }

      if (!response.ok) {
        setError(data.error || "No pudimos actualizar la contraseña.");
        return;
      }

      setSuccess(data.message || "Contraseña actualizada.");
      router.push(data.redirectTo || "/portal");
      router.refresh();
    } catch {
      setError("Ocurrió un error de red. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <PasswordField
        id="password"
        name="password"
        label="Nueva contraseña"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        showStrength
      />

      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirmá la nueva contraseña"
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
      />

      {error ? <p className="auth-error">{error}</p> : null}
      {success ? <p className="auth-success">{success}</p> : null}

      <button
        className="button button-primary auth-submit"
        type="submit"
        disabled={loading}
      >
        {loading ? "Guardando…" : "Actualizar contraseña"}
      </button>
    </form>
  );
}
