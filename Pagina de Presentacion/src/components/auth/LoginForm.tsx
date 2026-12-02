"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { PasswordField } from "@/components/auth/PasswordField";

type LoginFormProps = {
  nextPath?: string;
};

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          password,
          next: nextPath,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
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
        setError(data.error || "No pudimos iniciar sesión.");
        return;
      }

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
      <div className="auth-field">
        <label htmlFor="identifier">Usuario o correo electrónico</label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          required
        />
      </div>

      <PasswordField
        id="password"
        name="password"
        label="Contraseña"
        value={password}
        onChange={setPassword}
        autoComplete="current-password"
      />

      {error ? <p className="auth-error">{error}</p> : null}

      <button
        className="button button-primary auth-submit"
        type="submit"
        disabled={loading}
      >
        {loading ? "Ingresando…" : "Ingresar"}
      </button>

      <div className="auth-links">
        <Link href="/recuperar-password">¿Olvidaste tu contraseña?</Link>
        <Link href="/registro">Crear cuenta profesional</Link>
      </div>
    </form>
  );
}
