"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import type { CatalogAdminRow } from "@/lib/commercial/queries";
import { slugify } from "@/lib/commercial/slug";
import {
  estimateCommissionUsd,
  estimateMarginUsd,
} from "@/lib/commercial/roi-engine";
import { formatUsd } from "@/lib/commercial/queries-client";
import {
  EQUIPMENT_BRANDS,
  EQUIPMENT_SPECIALTIES,
} from "@/lib/commercial/schemas";

type EquipmentFormProps = {
  initial?: CatalogAdminRow | null;
};

type KvPair = { key: string; value: string };

function recordToPairs(record: Record<string, string>): KvPair[] {
  const entries = Object.entries(record);
  return entries.length ? entries.map(([key, value]) => ({ key, value })) : [{ key: "", value: "" }];
}

function pairsToRecord(pairs: KvPair[]): Record<string, string> {
  const result: Record<string, string> = {};
  for (const pair of pairs) {
    if (pair.key.trim() && pair.value.trim()) {
      result[pair.key.trim()] = pair.value.trim();
    }
  }
  return result;
}

export function EquipmentForm({ initial = null }: EquipmentFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial?.slug));
  const [brand, setBrand] = useState(initial?.brand ?? "GBA");
  const [specialty, setSpecialty] = useState(initial?.specialty ?? "Radiologia");
  const [modality, setModality] = useState(initial?.modality ?? "");
  const [shortDescription, setShortDescription] = useState(
    initial?.short_description ?? "",
  );
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false);
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? false);
  const [highlights, setHighlights] = useState<string[]>(
    initial?.highlights?.length ? initial.highlights : [""],
  );
  const [specs, setSpecs] = useState<KvPair[]>(
    recordToPairs(initial?.technical_specs ?? {}),
  );
  const [rooms, setRooms] = useState<KvPair[]>(
    recordToPairs(initial?.room_requirements ?? {}),
  );
  const [imageUrls, setImageUrls] = useState<string[]>(initial?.image_urls ?? []);
  const [brochureUrl, setBrochureUrl] = useState(initial?.brochure_url ?? "");
  const [preinstallUrl, setPreinstallUrl] = useState(
    initial?.preinstall_doc_url ?? "",
  );
  const [listPrice, setListPrice] = useState(initial?.list_price_usd ?? 0);
  const [costPrice, setCostPrice] = useState(initial?.cost_price_usd ?? 0);
  const [commissionPercent, setCommissionPercent] = useState(
    initial?.commission_percent ?? 0,
  );
  const [financingNotes, setFinancingNotes] = useState(
    initial?.default_financing_notes ?? "",
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const commissionUsd = useMemo(
    () => estimateCommissionUsd(Number(listPrice) || 0, Number(commissionPercent) || 0),
    [listPrice, commissionPercent],
  );
  const marginUsd = useMemo(
    () => estimateMarginUsd(Number(listPrice) || 0, Number(costPrice) || 0),
    [listPrice, costPrice],
  );

  function onNameChange(value: string) {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  async function uploadFile(
    kind: "equipment-image" | "brochure" | "preinstall-doc",
    file: File,
  ) {
    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("kind", kind);
      form.set("file", file);
      if (initial?.id) form.set("equipmentId", initial.id);

      const response = await fetch("/api/comercial/upload", {
        method: "POST",
        body: form,
      });
      const data = (await response.json()) as {
        error?: string;
        url?: string;
      };
      if (!response.ok || !data.url) {
        setError(data.error || "No se pudo subir el archivo.");
        return;
      }

      if (kind === "equipment-image") {
        setImageUrls((current) => [...current, data.url!]);
      } else if (kind === "brochure") {
        setBrochureUrl(data.url);
      } else {
        setPreinstallUrl(data.url);
      }
    } catch {
      setError("Error de red al subir archivo.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      name,
      slug,
      brand,
      specialty,
      modality: modality || null,
      short_description: shortDescription || null,
      highlights: highlights.map((item) => item.trim()).filter(Boolean),
      technical_specs: pairsToRecord(specs),
      room_requirements: pairsToRecord(rooms),
      image_urls: imageUrls,
      brochure_url: brochureUrl || null,
      preinstall_doc_url: preinstallUrl || null,
      is_featured: isFeatured,
      is_published: isPublished,
      pricing: {
        list_price_usd: Number(listPrice) || 0,
        cost_price_usd: Number(costPrice) || 0,
        commission_percent: Number(commissionPercent) || 0,
        default_financing_notes: financingNotes || null,
      },
    };

    try {
      const response = await fetch(
        initial?.id
          ? `/api/comercial/equipment/${initial.id}`
          : "/api/comercial/equipment",
        {
          method: initial?.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string; id?: string };
      if (!response.ok) {
        setError(data.error || "No se pudo guardar.");
        return;
      }
      router.push("/comercial/catalogo");
      router.refresh();
    } catch {
      setError("Error de red al guardar.");
    } finally {
      setLoading(false);
    }
  }

  async function onDelete() {
    if (!initial?.id) return;
    if (!window.confirm("¿Eliminar este equipo del catálogo?")) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/comercial/equipment/${initial.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error || "No se pudo eliminar.");
        return;
      }
      router.push("/comercial/catalogo");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="com-form" onSubmit={onSubmit}>
      <div className="com-grid-2">
        <label>
          Nombre
          <input value={name} onChange={(e) => onNameChange(e.target.value)} required />
        </label>
        <label>
          Slug
          <input
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            required
          />
        </label>
      </div>

      <div className="com-grid-3">
        <label>
          Marca
          <select value={brand} onChange={(e) => setBrand(e.target.value)}>
            {EQUIPMENT_BRANDS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Especialidad
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            {EQUIPMENT_SPECIALTIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          Modalidad
          <input value={modality} onChange={(e) => setModality(e.target.value)} />
        </label>
      </div>

      <label>
        Descripción corta
        <textarea
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
        />
      </label>

      <div className="toggle-row">
        <label>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          Destacado
        </label>
        <label>
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
          />
          Publicado
        </label>
      </div>

      <section className="upload-panel" aria-labelledby="media-title">
        <div className="upload-panel-head">
          <div>
            <h2 id="media-title">Fotos y documentos</h2>
            <p>
              Subí al menos una imagen para que el equipo no quede en blanco en
              el catálogo público. JPG, PNG o WEBP · máx. 5 MB.
            </p>
          </div>
          {uploading ? <span className="upload-status">Subiendo…</span> : null}
        </div>

        <div className="upload-grid">
          <label className="upload-drop">
            <strong>Imagen del equipo</strong>
            <span>Elegí un archivo o arrastralo acá</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadFile("equipment-image", file);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <label className="upload-drop">
            <strong>Brochure PDF</strong>
            <span>Ficha pública descargable</span>
            <input
              type="file"
              accept="application/pdf"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadFile("brochure", file);
                e.currentTarget.value = "";
              }}
            />
          </label>
          <label className="upload-drop">
            <strong>Pre-instalación PDF</strong>
            <span>Documento privado del portal</span>
            <input
              type="file"
              accept="application/pdf"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadFile("preinstall-doc", file);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </div>

        {imageUrls.length ? (
          <div className="media-preview">
            {imageUrls.map((url) => (
              <figure key={url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" />
                <button
                  type="button"
                  className="btn-com-danger"
                  onClick={() =>
                    setImageUrls((current) =>
                      current.filter((item) => item !== url),
                    )
                  }
                >
                  Quitar
                </button>
              </figure>
            ))}
          </div>
        ) : (
          <p className="upload-empty">
            Todavía no hay fotos cargadas. Sin imagen, el catálogo muestra un
            placeholder técnico.
          </p>
        )}

        <p className="upload-meta">
          Brochure: {brochureUrl || "—"}
          <br />
          Pre-instalación: {preinstallUrl || "—"}
        </p>
      </section>

      <div>
        <label>Highlights</label>
        <div className="list-editor">
          {highlights.map((item, index) => (
            <div className="list-row" key={`h-${index}`}>
              <input
                value={item}
                onChange={(e) =>
                  setHighlights((current) =>
                    current.map((value, i) =>
                      i === index ? e.target.value : value,
                    ),
                  )
                }
              />
              <button
                type="button"
                className="btn-com-ghost"
                onClick={() =>
                  setHighlights((current) =>
                    current.filter((_, i) => i !== index),
                  )
                }
              >
                Quitar
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn-com-ghost"
            onClick={() => setHighlights((current) => [...current, ""])}
          >
            Agregar highlight
          </button>
        </div>
      </div>

      <div className="com-grid-2">
        <div>
          <label>Especificaciones técnicas</label>
          <div className="kv-editor">
            {specs.map((pair, index) => (
              <div className="kv-row" key={`s-${index}`}>
                <input
                  placeholder="Clave"
                  value={pair.key}
                  onChange={(e) =>
                    setSpecs((current) =>
                      current.map((item, i) =>
                        i === index ? { ...item, key: e.target.value } : item,
                      ),
                    )
                  }
                />
                <input
                  placeholder="Valor"
                  value={pair.value}
                  onChange={(e) =>
                    setSpecs((current) =>
                      current.map((item, i) =>
                        i === index ? { ...item, value: e.target.value } : item,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className="btn-com-ghost"
                  onClick={() =>
                    setSpecs((current) => current.filter((_, i) => i !== index))
                  }
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-com-ghost"
              onClick={() =>
                setSpecs((current) => [...current, { key: "", value: "" }])
              }
            >
              Agregar spec
            </button>
          </div>
        </div>

        <div>
          <label>Requisitos de sala</label>
          <div className="kv-editor">
            {rooms.map((pair, index) => (
              <div className="kv-row" key={`r-${index}`}>
                <input
                  placeholder="Clave"
                  value={pair.key}
                  onChange={(e) =>
                    setRooms((current) =>
                      current.map((item, i) =>
                        i === index ? { ...item, key: e.target.value } : item,
                      ),
                    )
                  }
                />
                <input
                  placeholder="Valor"
                  value={pair.value}
                  onChange={(e) =>
                    setRooms((current) =>
                      current.map((item, i) =>
                        i === index ? { ...item, value: e.target.value } : item,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  className="btn-com-ghost"
                  onClick={() =>
                    setRooms((current) => current.filter((_, i) => i !== index))
                  }
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn-com-ghost"
              onClick={() =>
                setRooms((current) => [...current, { key: "", value: "" }])
              }
            >
              Agregar requisito
            </button>
          </div>
        </div>
      </div>

      <div className="panel-card private-only">
        <h2>Precios internos (solo admin)</h2>
        <div className="com-grid-3">
          <label>
            Precio lista USD
            <input
              type="number"
              min={0}
              step="0.01"
              value={listPrice}
              onChange={(e) => setListPrice(Number(e.target.value))}
            />
          </label>
          <label>
            Costo USD
            <input
              type="number"
              min={0}
              step="0.01"
              value={costPrice}
              onChange={(e) => setCostPrice(Number(e.target.value))}
            />
          </label>
          <label>
            Comisión %
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(Number(e.target.value))}
            />
          </label>
        </div>
        <p className="comercial-lead">
          Margen estimado: <strong>{formatUsd(marginUsd)}</strong> · Comisión
          estimada: <strong>{formatUsd(commissionUsd)}</strong>
        </p>
        <label>
          Notas de financiación por defecto
          <textarea
            value={financingNotes}
            onChange={(e) => setFinancingNotes(e.target.value)}
          />
        </label>
      </div>

      {error ? <p style={{ color: "#ff8f9c" }}>{error}</p> : null}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button className="btn-com" type="submit" disabled={loading || uploading}>
          {loading ? "Guardando…" : "Guardar equipo"}
        </button>
        {initial?.id ? (
          <button
            type="button"
            className="btn-com-danger"
            onClick={onDelete}
            disabled={loading}
          >
            Eliminar
          </button>
        ) : null}
      </div>
    </form>
  );
}
