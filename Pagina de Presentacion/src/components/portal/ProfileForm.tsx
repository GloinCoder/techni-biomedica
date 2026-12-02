"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SEGMENT_LABELS, SEGMENTS, type Segment } from "@/lib/auth/schemas";

type ProfileFormProps = {
  fullName: string;
  organization: string;
  segment: Segment | "";
  phone: string;
  email: string;
};

export function ProfileForm({
  fullName,
  organization,
  segment,
  phone,
  email,
}: ProfileFormProps) {
  const router = useRouter();
  const [nameValue, setNameValue] = useState(fullName);
  const [organizationValue, setOrganizationValue] = useState(organization);
  const [segmentValue, setSegmentValue] = useState<Segment | "">(segment);
  const [phoneValue, setPhoneValue] = useState(phone);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/portal/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: nameValue,
          organization: organizationValue,
          segment: segmentValue,
          phone: phoneValue,
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "No se pudo guardar el perfil.");
        return;
      }

      setSuccess("Perfil actualizado.");
      router.refresh();
    } catch {
      setError("Error de red. Probá de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="portal-form" onSubmit={onSubmit} noValidate>
      <label>
        Nombre completo
        <input
          value={nameValue}
          onChange={(event) => setNameValue(event.target.value)}
          required
        />
      </label>
      <label>
        Organización
        <input
          value={organizationValue}
          onChange={(event) => setOrganizationValue(event.target.value)}
          required
        />
      </label>
      <label>
        Segmento
        <select
          value={segmentValue}
          onChange={(event) =>
            setSegmentValue(event.target.value as Segment | "")
          }
          required
        >
          <option value="" disabled>
            Seleccioná un segmento
          </option>
          {SEGMENTS.map((item) => (
            <option key={item} value={item}>
              {SEGMENT_LABELS[item]}
            </option>
          ))}
        </select>
      </label>
      <label>
        Teléfono
        <input
          value={phoneValue}
          onChange={(event) => setPhoneValue(event.target.value)}
        />
      </label>
      <label>
        Correo electrónico
        <input value={email} disabled readOnly />
      </label>

      {error ? <p className="auth-error">{error}</p> : null}
      {success ? <p className="auth-success">{success}</p> : null}

      <button className="btn-navy" type="submit" disabled={loading}>
        {loading ? "Guardando…" : "Guardar cambios"}
      </button>

      <p className="portal-lead" style={{ marginBottom: 0 }}>
        Para cambiar la contraseña usá{" "}
        <Link href="/actualizar-password">Actualizar contraseña</Link>.
      </p>
    </form>
  );
}
