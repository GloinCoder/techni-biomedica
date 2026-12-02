"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { PasswordField } from "@/components/auth/PasswordField";
import { SEGMENT_LABELS, SEGMENTS, type Segment } from "@/lib/auth/schemas";

type RegisterFormProps = {
  nextPath?: string;
};

export function RegisterForm({ nextPath }: RegisterFormProps) {
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [segment, setSegment] = useState<Segment | "">("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          organization,
          segment,
          phone,
          email,
          password,
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        message?: string;
      };

      if (response.status === 429) {
        setError(
          data.error ||
            "Demasiados intentos. Esperá un rato e intentá de nuevo.",
        );
        return;
      }

      if (!response.ok) {
        setError(data.error || "No pudimos crear la cuenta.");
        return;
      }

      setSuccess(
        data.message ||
          "Revisá tu correo para confirmar la cuenta.",
      );
      setPassword("");
    } catch {
      setError("Ocurrió un error de red. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={onSubmit} noValidate>
      <div className="auth-field">
        <label htmlFor="fullName">Nombre completo</label>
        <input
          id="fullName"
          name="fullName"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          autoComplete="name"
          required
        />
      </div>

      <div className="auth-field">
        <label htmlFor="organization">Institución / organización</label>
        <input
          id="organization"
          name="organization"
          value={organization}
          onChange={(event) => setOrganization(event.target.value)}
          required
        />
      </div>

      <div className="auth-field">
        <label htmlFor="segment">Segmento</label>
        <select
          id="segment"
          name="segment"
          value={segment}
          onChange={(event) => setSegment(event.target.value as Segment | "")}
          required
        >
          <option value="" disabled>
            Seleccioná una opción
          </option>
          {SEGMENTS.map((value) => (
            <option key={value} value={value}>
              {SEGMENT_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <div className="auth-field">
        <label htmlFor="phone">Teléfono (opcional)</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          autoComplete="tel"
        />
      </div>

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

      <PasswordField
        id="password"
        name="password"
        label="Contraseña"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        showStrength
      />

      {error ? <p className="auth-error">{error}</p> : null}
      {success ? <p className="auth-success">{success}</p> : null}

      <button
        className="button button-primary auth-submit"
        type="submit"
        disabled={loading}
      >
        {loading ? "Creando cuenta…" : "Crear cuenta profesional"}
      </button>

      <div className="auth-links">
        <span>¿Ya tenés cuenta?</span>
        <Link
          href={
            nextPath
              ? `/login?next=${encodeURIComponent(nextPath)}`
              : "/login"
          }
        >
          Ingresar
        </Link>
      </div>
    </form>
  );
}
