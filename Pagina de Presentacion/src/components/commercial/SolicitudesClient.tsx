"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { QuoteRequestAdminRow } from "@/lib/commercial/queries";
import {
  extractEquipmentFromItems,
  formatDateTime,
} from "@/lib/commercial/queries-client";

type SolicitudesClientProps = {
  rows: QuoteRequestAdminRow[];
  status: string;
};

function whatsappHref(
  phone: string | null | undefined,
  organization: string | null | undefined,
  projectName: string | null | undefined,
): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  const normalized = digits.startsWith("54") ? digits : `54${digits}`;
  const message = `Hola${organization ? ` ${organization}` : ""}, soy del equipo comercial de Techni Biomédica. Te contacto por tu solicitud${
    projectName ? ` del proyecto "${projectName}"` : ""
  }. ¿Agendamos una breve llamada para avanzar con la propuesta técnica y comercial?`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function SolicitudesClient({ rows, status }: SolicitudesClientProps) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patchStatus(id: string, nextStatus: string) {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(`/api/comercial/quote-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "No se pudo actualizar el estado.");
        return;
      }
      router.refresh();
    } catch {
      setError("Error de red al actualizar.");
    } finally {
      setBusyId(null);
    }
  }

  async function convert(id: string) {
    setBusyId(id);
    setError(null);
    try {
      const response = await fetch(
        `/api/comercial/quote-requests/${id}/convert`,
        { method: "POST" },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "No se pudo convertir a CRM.");
        return;
      }
      router.refresh();
    } catch {
      setError("Error de red al convertir.");
    } finally {
      setBusyId(null);
    }
  }

  const filters = [
    { value: "todas", label: "Todas" },
    { value: "pendiente", label: "Pendiente" },
    { value: "en_revision", label: "En revisión" },
    { value: "cotizada", label: "Cotizada" },
    { value: "archivada", label: "Archivada" },
  ];

  return (
    <>
      <div className="filters-row">
        {filters.map((filter) => (
          <a
            key={filter.value}
            href={`/comercial/solicitudes?status=${filter.value}`}
            className={status === filter.value ? "active" : undefined}
          >
            {filter.label}
          </a>
        ))}
      </div>

      {error ? <p style={{ color: "#ff8f9c" }}>{error}</p> : null}

      {rows.length ? (
        <div className="table-wrap">
          <table className="comercial-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Proyecto / equipos</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const wa = whatsappHref(
                  row.profile?.phone,
                  row.profile?.organization,
                  row.project_name,
                );
                const equipment = extractEquipmentFromItems(row.items);
                return (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.profile?.full_name || "Sin nombre"}</strong>
                      <div>{row.profile?.organization || "—"}</div>
                      <div style={{ color: "#8fa0b5", fontSize: 12 }}>
                        {row.profile?.segment || "—"} · {row.profile?.email}
                      </div>
                      <div style={{ color: "#8fa0b5", fontSize: 12 }}>
                        {row.profile?.phone || "Sin teléfono"} ·{" "}
                        {formatDateTime(row.created_at)}
                      </div>
                    </td>
                    <td>
                      <strong>{row.project_name || "Sin proyecto"}</strong>
                      <div>
                        {equipment.map((item) => item.name).filter(Boolean).join(", ") ||
                          "Sin equipos"}
                      </div>
                      {row.notes ? (
                        <div style={{ color: "#9aabbf", marginTop: 6 }}>
                          {row.notes}
                        </div>
                      ) : null}
                    </td>
                    <td>
                      <select
                        value={
                          row.status === "submitted" ? "pendiente" : row.status
                        }
                        disabled={busyId === row.id}
                        onChange={(event) =>
                          patchStatus(row.id, event.target.value)
                        }
                      >
                        <option value="pendiente">pendiente</option>
                        <option value="en_revision">en_revision</option>
                        <option value="cotizada">cotizada</option>
                        <option value="archivada">archivada</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "grid", gap: 8 }}>
                        {wa ? (
                          <a
                            className="btn-com"
                            href={wa}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Contactar por WhatsApp
                          </a>
                        ) : null}
                        <button
                          type="button"
                          className="btn-com-ghost"
                          disabled={busyId === row.id}
                          onClick={() => convert(row.id)}
                        >
                          Crear cuenta + oportunidad
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-com">No hay solicitudes con ese filtro.</div>
      )}
    </>
  );
}
