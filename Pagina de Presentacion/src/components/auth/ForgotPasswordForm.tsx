"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (response.status === 429) {
        setError(
          data.error ||
            "Demasiados intentos. Esperá unos minutos e intentá de nuevo.",
        );
        return;
      }

      if (!response.ok) {
        setError(data.error || "No pudimos procesar la solicitud.");
        return;
      }

      setSuccess(
        data.message ||
          "Si el correo está registrado, te enviamos instrucciones.",
      );
    } catch {
      setError("Ocurrió un error de red. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <div className="auth-field">
        <label htmlFor="email">Correo electrónico</label>
        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </div>

      {error ? <p className="auth-error">{error}</p> : null}
      {success ? <p className="auth-success">{success}</p> : null}

      <button
        className="button button-primary auth-submit"
        type="submit"
        disabled={loading}
      >
        {loading ? "Enviando…" : "Enviar instrucciones"}
      </button>

      <div className="auth-links">
        <Link href="/login">Volver al ingreso</Link>
      </div>
    </form>
  );
}
