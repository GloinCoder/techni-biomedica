"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { QuoteItem, QuoteRoiSnapshot } from "@/lib/commercial/crm";
import { sumQuoteItems } from "@/lib/commercial/crm";
import { formatUsd } from "@/lib/commercial/queries-client";

type Account = { id: string; name: string };
type Opportunity = { id: string; account_id: string; title: string };
type Profile = { id: string; full_name: string | null; organization: string | null; email: string | null };
type EquipmentOpt = {
  id: string;
  slug: string;
  name: string;
  list_price_usd: number | null;
};

type Props = {
  quoteId?: string;
  initialAccountId?: string | null;
  initialOpportunityId?: string | null;
};

function newItem(partial?: Partial<QuoteItem>): QuoteItem {
  return {
    id: crypto.randomUUID(),
    name: "",
    description: "",
    quantity: 1,
    unit_price_usd: 0,
    is_optional: false,
    equipment_id: null,
    equipment_slug: null,
    ...partial,
  };
}

function plusDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function QuoteBuilderClient({
  quoteId,
  initialAccountId,
  initialOpportunityId,
}: Props) {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [equipment, setEquipment] = useState<EquipmentOpt[]>([]);
  const [accountId, setAccountId] = useState(initialAccountId || "");
  const [opportunityId, setOpportunityId] = useState(initialOpportunityId || "");
  const [clientUserId, setClientUserId] = useState("");
  const [items, setItems] = useState<QuoteItem[]>([newItem()]);
  const [financing, setFinancing] = useState(
    "Anticipo 30%. Saldo en cuotas mensuales en USD. Condiciones sujetas a evaluación crediticia.",
  );
  const [warranty, setWarranty] = useState(
    "Garantía de fábrica + soporte técnico autorizado Techni Biomédica en todo el país.",
  );
  const [validUntil, setValidUntil] = useState(plusDays(15));
  const [status, setStatus] = useState("borrador");
  const [attachRoi, setAttachRoi] = useState(false);
  const [roi, setRoi] = useState<QuoteRoiSnapshot>({
    equipmentPriceUsd: 0,
    downPaymentPercent: 30,
    termMonths: 36,
    annualRatePercent: 9,
    studyValueUsd: 45,
    studiesPerDay: 12,
    workingDaysPerMonth: 22,
    operatingCostPercent: 25,
  });
  const [loading, setLoading] = useState(Boolean(quoteId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void (async () => {
        const [a, o, p, e] = await Promise.all([
          fetch("/api/comercial/accounts"),
          fetch("/api/comercial/opportunities"),
          fetch("/api/comercial/client-profiles"),
          fetch("/api/comercial/equipment"),
        ]);
        if (a.ok) setAccounts((await a.json()).accounts ?? []);
        if (o.ok) setOpportunities((await o.json()).opportunities ?? []);
        if (p.ok) setProfiles((await p.json()).profiles ?? []);
        if (e.ok) {
          const json = await e.json();
          setEquipment(
            (json.equipment ?? []).map(
              (row: {
                id: string;
                slug: string;
                name: string;
                list_price_usd: number | null;
              }) => ({
                id: row.id,
                slug: row.slug,
                name: row.name,
                list_price_usd: row.list_price_usd,
              }),
            ),
          );
        }
      })();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!quoteId) return;
    const timer = window.setTimeout(() => {
      void (async () => {
        const res = await fetch(`/api/comercial/quotes/${quoteId}`);
        if (!res.ok) {
          setError("No se pudo cargar la cotización.");
          setLoading(false);
          return;
        }
        const { quote } = await res.json();
        setAccountId(quote.account_id || "");
        setOpportunityId(quote.opportunity_id || "");
        setClientUserId(quote.client_user_id || "");
        setItems(
          Array.isArray(quote.items) && quote.items.length
            ? quote.items
            : [newItem()],
        );
        setFinancing(quote.financing_terms || "");
        setWarranty(quote.warranty_terms || "");
        setValidUntil(quote.valid_until || plusDays(15));
        setStatus(quote.status || "borrador");
        const snap = quote.roi_snapshot;
        if (snap && typeof snap.equipmentPriceUsd === "number") {
          setAttachRoi(true);
          setRoi(snap);
        }
        setLoading(false);
      })();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [quoteId]);

  const filteredOpps = useMemo(
    () => opportunities.filter((opp) => !accountId || opp.account_id === accountId),
    [opportunities, accountId],
  );

  const total = sumQuoteItems(items, false);
  const roiForSave = useMemo(
    () => ({
      ...roi,
      equipmentPriceUsd: total || roi.equipmentPriceUsd,
    }),
    [roi, total],
  );

  async function save() {
    setSaving(true);
    setError(null);
    const payload = {
      account_id: accountId,
      opportunity_id: opportunityId || null,
      client_user_id: clientUserId || null,
      items,
      financing_terms: financing || null,
      warranty_terms: warranty || null,
      valid_until: validUntil,
      status,
      attach_roi: attachRoi,
      roi_snapshot: attachRoi ? roiForSave : null,
    };
    const res = await fetch(
      quoteId ? `/api/comercial/quotes/${quoteId}` : "/api/comercial/quotes",
      {
        method: quoteId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(json.error || "No se pudo guardar.");
      return;
    }
    router.push("/comercial/cotizador");
    router.refresh();
  }

  if (loading) return <div className="empty-com">Cargando constructor…</div>;

  return (
    <div className="panel-card form-grid">
      {error ? <p className="field-error">{error}</p> : null}
      <label>
        Cuenta / clínica
        <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          <option value="">Seleccionar…</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Oportunidad (opcional)
        <select
          value={opportunityId}
          onChange={(e) => setOpportunityId(e.target.value)}
        >
          <option value="">Sin vincular</option>
          {filteredOpps.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
      </label>
      <label>
        Cliente portal (opcional)
        <select
          value={clientUserId}
          onChange={(e) => setClientUserId(e.target.value)}
        >
          <option value="">Sin vincular</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name || p.email} {p.organization ? `· ${p.organization}` : ""}
            </option>
          ))}
        </select>
      </label>

      <div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
          <button
            type="button"
            className="btn-com"
            onClick={() => {
              const eq = equipment[0];
              if (!eq) {
                setItems((prev) => [...prev, newItem({ name: "Equipo" })]);
                return;
              }
              setItems((prev) => [
                ...prev,
                newItem({
                  name: eq.name,
                  unit_price_usd: Number(eq.list_price_usd ?? 0),
                  equipment_id: eq.id,
                  equipment_slug: eq.slug,
                }),
              ]);
            }}
          >
            Agregar equipo del catálogo
          </button>
          <button
            type="button"
            className="btn-com-ghost"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                newItem({ name: "Instalación / ítem personalizado" }),
              ])
            }
          >
            Agregar ítem personalizado
          </button>
        </div>
        {equipment.length ? (
          <label>
            Precargar desde catálogo
            <select
              defaultValue=""
              onChange={(e) => {
                const eq = equipment.find((x) => x.id === e.target.value);
                if (!eq) return;
                setItems((prev) => [
                  ...prev,
                  newItem({
                    name: eq.name,
                    unit_price_usd: Number(eq.list_price_usd ?? 0),
                    equipment_id: eq.id,
                    equipment_slug: eq.slug,
                  }),
                ]);
                e.target.value = "";
              }}
            >
              <option value="">Elegir equipo…</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name} · {formatUsd(Number(eq.list_price_usd ?? 0))}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {items.map((item, index) => (
        <div
          key={item.id}
          style={{
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 10,
            padding: 10,
            display: "grid",
            gap: 8,
          }}
        >
          <label>
            Nombre
            <input
              value={item.name}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) =>
                    i === index ? { ...row, name: e.target.value } : row,
                  ),
                )
              }
            />
          </label>
          <label>
            Descripción breve
            <input
              value={item.description || ""}
              onChange={(e) =>
                setItems((prev) =>
                  prev.map((row, i) =>
                    i === index ? { ...row, description: e.target.value } : row,
                  ),
                )
              }
            />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
            <label>
              Cantidad
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === index
                        ? { ...row, quantity: Number(e.target.value) || 1 }
                        : row,
                    ),
                  )
                }
              />
            </label>
            <label>
              Precio unit. USD
              <input
                type="number"
                min={0}
                value={item.unit_price_usd}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === index
                        ? {
                            ...row,
                            unit_price_usd: Number(e.target.value) || 0,
                          }
                        : row,
                    ),
                  )
                }
              />
            </label>
            <label>
              Opcional
              <select
                value={item.is_optional ? "1" : "0"}
                onChange={(e) =>
                  setItems((prev) =>
                    prev.map((row, i) =>
                      i === index
                        ? { ...row, is_optional: e.target.value === "1" }
                        : row,
                    ),
                  )
                }
              >
                <option value="0">No (suma al total)</option>
                <option value="1">Sí (sugerido)</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            className="btn-com-danger"
            onClick={() =>
              setItems((prev) =>
                prev.length === 1 ? prev : prev.filter((_, i) => i !== index),
              )
            }
          >
            Quitar ítem
          </button>
        </div>
      ))}

      <p>
        Total base: <strong>{formatUsd(total)}</strong>
      </p>

      <label>
        Financiación
        <textarea value={financing} onChange={(e) => setFinancing(e.target.value)} />
      </label>
      <label>
        Garantía
        <textarea value={warranty} onChange={(e) => setWarranty(e.target.value)} />
      </label>
      <label>
        Válido hasta
        <input
          type="date"
          value={validUntil}
          onChange={(e) => setValidUntil(e.target.value)}
        />
      </label>
      <label>
        Estado
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="borrador">Borrador</option>
          <option value="enviado">Enviado</option>
          <option value="visto">Visto</option>
          <option value="aceptado">Aceptado</option>
          <option value="vencido">Vencido</option>
        </select>
      </label>

      <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input
          type="checkbox"
          checked={attachRoi}
          onChange={(e) => setAttachRoi(e.target.checked)}
        />
        Adjuntar Simulador ROI al cliente
      </label>

      {attachRoi ? (
        <div className="com-grid-2">
          {(
            [
              ["downPaymentPercent", "Anticipo %"],
              ["termMonths", "Cuotas"],
              ["annualRatePercent", "Tasa %"],
              ["studyValueUsd", "Valor estudio USD"],
              ["studiesPerDay", "Estudios/día"],
              ["workingDaysPerMonth", "Días/mes"],
              ["operatingCostPercent", "Costo operativo %"],
            ] as const
          ).map(([key, label]) => (
            <label key={key}>
              {label}
              <input
                type="number"
                value={roi[key]}
                onChange={(e) =>
                  setRoi((prev) => ({
                    ...prev,
                    [key]: Number(e.target.value) || 0,
                  }))
                }
              />
            </label>
          ))}
        </div>
      ) : null}

      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          className="btn-com"
          disabled={saving || !accountId || !items.length}
          onClick={() => void save()}
        >
          {saving ? "Guardando…" : "Guardar cotización"}
        </button>
      </div>
    </div>
  );
}
