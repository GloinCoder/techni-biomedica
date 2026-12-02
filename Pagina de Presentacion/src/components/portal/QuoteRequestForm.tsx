"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { PublicEquipmentListItem } from "@/lib/equipment/types";
import { brandLabel } from "@/lib/equipment/labels";

type QuoteRequestFormProps = {
  catalog: PublicEquipmentListItem[];
  initialSlugs: string[];
};

export function QuoteRequestForm({
  catalog,
  initialSlugs,
}: QuoteRequestFormProps) {
  const router = useRouter();
  const validInitial = useMemo(
    () =>
      initialSlugs.filter((slug) => catalog.some((item) => item.slug === slug)),
    [catalog, initialSlugs],
  );

  const [projectName, setProjectName] = useState("");
  const [selected, setSelected] = useState<string[]>(validInitial);
  const [needsFinancing, setNeedsFinancing] = useState(false);
  const [needsSiteSurvey, setNeedsSiteSurvey] = useState(false);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggleSlug(slug: string) {
    setSelected((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const response = await fetch("/api/portal/quote-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectName,
          equipmentSlugs: selected,
          needsFinancing,
          needsSiteSurvey,
          notes,
        }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error || "No se pudo enviar la solicitud.");
        return;
      }

      setSuccess("Solicitud enviada. El equipo comercial la va a revisar.");
      setProjectName("");
      setNotes("");
      setNeedsFinancing(false);
      setNeedsSiteSurvey(false);
      setSelected([]);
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
        Nombre del proyecto
        <input
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          placeholder='Ej. "Sala de Rayos 2"'
          required
        />
      </label>

      <div>
        <label>Equipos del catálogo</label>
        <div className="equipment-picker">
          {catalog.map((item) => (
            <label key={item.id}>
              <input
                type="checkbox"
                checked={selected.includes(item.slug)}
                onChange={() => toggleSlug(item.slug)}
              />
              <span>
                {item.name}
                <small>
                  {brandLabel(item.brand)}
                  {item.modality ? ` · ${item.modality}` : ""}
                </small>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="portal-checkboxes">
        <label>
          <input
            type="checkbox"
            checked={needsFinancing}
            onChange={(event) => setNeedsFinancing(event.target.checked)}
          />
          Necesito financiación / leasing
        </label>
        <label>
          <input
            type="checkbox"
            checked={needsSiteSurvey}
            onChange={(event) => setNeedsSiteSurvey(event.target.checked)}
          />
          Necesito visita técnica de relevamiento
        </label>
      </div>

      <label>
        Notas
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Contanos plazos, obra civil, marca instalada hoy, etc."
        />
      </label>

      {error ? <p className="auth-error">{error}</p> : null}
      {success ? <p className="auth-success">{success}</p> : null}

      <button className="btn-primary" type="submit" disabled={loading}>
        {loading ? "Enviando…" : "Enviar solicitud de cotización"}
      </button>
    </form>
  );
}
