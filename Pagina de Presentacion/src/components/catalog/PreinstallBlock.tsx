"use client";

import Link from "next/link";
import { Download, Lock } from "lucide-react";
import { useState } from "react";
import { quoteLoginPath, quoteSignupPath } from "@/lib/equipment/whatsapp";

type PreinstallBlockProps = {
  slug: string;
  isAuthenticated: boolean;
  roomRequirements: Record<string, string>;
};

export function PreinstallBlock({
  slug,
  isAuthenticated,
  roomRequirements,
}: PreinstallBlockProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function downloadDoc() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/portal/technical-doc/${slug}`);
      const contentType = response.headers.get("content-type") || "";

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setError(data.error || "No se pudo descargar la documentación.");
        return;
      }

      if (contentType.includes("application/json")) {
        const data = (await response.json()) as { url?: string };
        if (data.url) {
          window.open(data.url, "_blank", "noopener,noreferrer");
          return;
        }
        setError("No se recibió una URL firmada válida.");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `preinstalacion-${slug}.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Error de red al solicitar la documentación.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="detail-block">
      <h2>Requerimientos de pre-instalación de sala</h2>
      <p>
        Resumen orientativo para planificar obra, blindaje y conectividad. La
        documentación completa se libera con cuenta profesional.
      </p>
      <div className="room-list">
        {Object.entries(roomRequirements).map(([label, value]) => (
          <div key={label}>
            <strong>{label}</strong>
            <span>{value}</span>
          </div>
        ))}
      </div>

      <div className="lock-card">
        <h3>Documentación técnica completa y guía de sala</h3>
        {isAuthenticated ? (
          <>
            <p>
              Descargá el checklist de pre-instalación o el documento técnico
              asociado a este equipo.
            </p>
            <div className="lock-actions">
              <button
                type="button"
                className="btn-navy"
                onClick={downloadDoc}
                disabled={loading}
              >
                <Download size={16} aria-hidden="true" />
                {loading
                  ? "Preparando…"
                  : "Descargar documentación de pre-instalación"}
              </button>
            </div>
            {error ? <p className="auth-error">{error}</p> : null}
          </>
        ) : (
          <>
            <p>
              <Lock size={14} aria-hidden="true" /> Registrándote gratis
              accedés a planos/guía de pre-instalación, armado de proyectos y
              presupuestos online. Crear cuenta toma menos de 20 segundos.
            </p>
            <div className="lock-actions">
              <Link className="btn-primary" href={quoteSignupPath(slug)}>
                Crear cuenta profesional
              </Link>
              <Link className="btn-secondary" href={quoteLoginPath(slug)}>
                Ya tengo cuenta
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
