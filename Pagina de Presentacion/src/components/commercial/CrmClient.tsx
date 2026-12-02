"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ACCOUNT_SEGMENTS,
  OPPORTUNITY_STAGE_LABELS,
  OPPORTUNITY_STAGES,
  followupTone,
  type OpportunityStage,
} from "@/lib/commercial/crm";
import { formatUsd } from "@/lib/commercial/queries-client";

type Account = {
  id: string;
  name: string;
  segment: string | null;
  organization: string | null;
  city: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  notes: string | null;
};

type Opportunity = {
  id: string;
  account_id: string;
  title: string;
  stage: OpportunityStage | string;
  estimated_value_usd: number | null;
  notes: string | null;
  next_followup_date: string | null;
  account?: Account | null;
};

function waLink(phone: string | null | undefined, text: string) {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return null;
  const normalized = digits.startsWith("54") ? digits : `54${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

const emptyAccount = {
  name: "",
  segment: "" as string,
  organization: "",
  city: "",
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  notes: "",
};

export function CrmClient() {
  const [tab, setTab] = useState<"kanban" | "accounts">("kanban");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [accountModal, setAccountModal] = useState<null | {
    mode: "create" | "edit";
    values: typeof emptyAccount;
    id?: string;
  }>(null);
  const [oppModal, setOppModal] = useState<null | {
    accountId: string;
    title: string;
    estimated_value_usd: string;
    next_followup_date: string;
    notes: string;
  }>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [aRes, oRes] = await Promise.all([
        fetch("/api/comercial/accounts"),
        fetch("/api/comercial/opportunities"),
      ]);
      if (!aRes.ok || !oRes.ok) throw new Error("No se pudo cargar el CRM.");
      const aJson = await aRes.json();
      const oJson = await oRes.json();
      setAccounts(aJson.accounts ?? []);
      setOpportunities(oJson.opportunities ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de carga.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const byStage = useMemo(() => {
    const map = Object.fromEntries(
      OPPORTUNITY_STAGES.map((stage) => [stage, [] as Opportunity[]]),
    ) as Record<OpportunityStage, Opportunity[]>;
    for (const opp of opportunities) {
      const stage = (
        OPPORTUNITY_STAGES.includes(opp.stage as OpportunityStage)
          ? opp.stage
          : "prospecto"
      ) as OpportunityStage;
      map[stage].push(opp);
    }
    return map;
  }, [opportunities]);

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((account) => {
      if (segment !== "all" && account.segment !== segment) return false;
      if (!q) return true;
      return [account.name, account.organization, account.city, account.contact_name]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [accounts, search, segment]);

  async function moveStage(id: string, stage: OpportunityStage) {
    setOpportunities((prev) =>
      prev.map((opp) => (opp.id === id ? { ...opp, stage } : opp)),
    );
    const res = await fetch(`/api/comercial/opportunities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error || "No se pudo mover la oportunidad.");
      await load();
    }
  }

  async function saveAccount() {
    if (!accountModal) return;
    const payload = {
      name: accountModal.values.name,
      segment: accountModal.values.segment || null,
      organization: accountModal.values.organization || null,
      city: accountModal.values.city || null,
      contact_name: accountModal.values.contact_name || null,
      contact_email: accountModal.values.contact_email || null,
      contact_phone: accountModal.values.contact_phone || null,
      notes: accountModal.values.notes || null,
    };
    const res = await fetch(
      accountModal.mode === "edit" && accountModal.id
        ? `/api/comercial/accounts/${accountModal.id}`
        : "/api/comercial/accounts",
      {
        method: accountModal.mode === "edit" ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error || "No se pudo guardar la cuenta.");
      return;
    }
    setAccountModal(null);
    await load();
  }

  async function saveOpportunity() {
    if (!oppModal) return;
    const res = await fetch("/api/comercial/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        account_id: oppModal.accountId,
        title: oppModal.title,
        estimated_value_usd: oppModal.estimated_value_usd
          ? Number(oppModal.estimated_value_usd)
          : null,
        next_followup_date: oppModal.next_followup_date || null,
        notes: oppModal.notes || null,
        stage: "prospecto",
      }),
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setError(json.error || "No se pudo crear la oportunidad.");
      return;
    }
    setOppModal(null);
    setTab("kanban");
    await load();
  }

  return (
    <>
      <div className="com-tabs">
        <button
          type="button"
          className={tab === "kanban" ? "active" : ""}
          onClick={() => setTab("kanban")}
        >
          Tablero Kanban
        </button>
        <button
          type="button"
          className={tab === "accounts" ? "active" : ""}
          onClick={() => setTab("accounts")}
        >
          Cuentas / Clínicas
        </button>
        <button
          type="button"
          className="btn-com"
          onClick={() =>
            setAccountModal({ mode: "create", values: { ...emptyAccount } })
          }
        >
          Nueva cuenta
        </button>
      </div>

      {error ? <p className="field-error">{error}</p> : null}
      {loading ? <div className="empty-com">Cargando CRM…</div> : null}

      {!loading && tab === "kanban" ? (
        <div className="kanban-board">
          {OPPORTUNITY_STAGES.map((stage) => {
            const rows = byStage[stage];
            const total = rows.reduce(
              (sum, row) => sum + Number(row.estimated_value_usd ?? 0),
              0,
            );
            return (
              <section
                key={stage}
                className="kanban-col"
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggingId) void moveStage(draggingId, stage);
                  setDraggingId(null);
                }}
              >
                <header>
                  <strong>{OPPORTUNITY_STAGE_LABELS[stage]}</strong>
                  <span>
                    {rows.length} · {formatUsd(total)}
                  </span>
                </header>
                {rows.map((opp) => {
                  const tone = followupTone(opp.next_followup_date, opp.stage);
                  const phone = opp.account?.contact_phone;
                  const wa = waLink(
                    phone,
                    `Hola ${opp.account?.contact_name || ""}, te escribo de Techni Biomédica por ${opp.title}.`,
                  );
                  return (
                    <article
                      key={opp.id}
                      className={`kanban-card${tone === "overdue" ? " overdue" : ""}${tone === "today" ? " today" : ""}`}
                      draggable
                      onDragStart={() => setDraggingId(opp.id)}
                      onDragEnd={() => setDraggingId(null)}
                    >
                      <h3>{opp.title}</h3>
                      <p>
                        {opp.account?.name || "Sin clínica"}
                        {opp.account?.segment ? ` · ${opp.account.segment}` : ""}
                      </p>
                      <p>
                        <strong style={{ color: "#fff" }}>
                          {formatUsd(Number(opp.estimated_value_usd ?? 0))}
                        </strong>
                        {opp.next_followup_date
                          ? ` · Seg. ${opp.next_followup_date}`
                          : ""}
                      </p>
                      {opp.notes ? <p>{opp.notes}</p> : null}
                      <label>
                        Etapa
                        <select
                          value={opp.stage}
                          onChange={(e) =>
                            void moveStage(
                              opp.id,
                              e.target.value as OpportunityStage,
                            )
                          }
                        >
                          {OPPORTUNITY_STAGES.map((s) => (
                            <option key={s} value={s}>
                              {OPPORTUNITY_STAGE_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="card-actions">
                        {wa ? (
                          <a
                            className="btn-com-ghost"
                            href={wa}
                            target="_blank"
                            rel="noreferrer"
                          >
                            WhatsApp
                          </a>
                        ) : null}
                        <Link
                          className="btn-com"
                          href={`/comercial/cotizador/nuevo?opportunityId=${opp.id}&accountId=${opp.account_id}`}
                        >
                          Cotizar
                        </Link>
                        <Link
                          className="btn-com-ghost"
                          href={`/comercial/relevamiento?accountId=${opp.account_id}`}
                        >
                          Relevar sala
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </section>
            );
          })}
        </div>
      ) : null}

      {!loading && tab === "accounts" ? (
        <section className="panel-card">
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginBottom: 12,
            }}
          >
            <input
              placeholder="Buscar clínica / contacto"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, minWidth: 180, minHeight: 40 }}
            />
            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              style={{ minHeight: 40 }}
            >
              <option value="all">Todos los segmentos</option>
              {ACCOUNT_SEGMENTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="table-wrap">
            <table className="comercial-table">
              <thead>
                <tr>
                  <th>Cuenta</th>
                  <th>Segmento</th>
                  <th>Ciudad</th>
                  <th>Contacto</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredAccounts.map((account) => (
                  <tr key={account.id}>
                    <td>
                      <strong>{account.name}</strong>
                      <div>{account.organization || "—"}</div>
                    </td>
                    <td>{account.segment || "—"}</td>
                    <td>{account.city || "—"}</td>
                    <td>
                      {account.contact_name || "—"}
                      <div>{account.contact_phone || ""}</div>
                    </td>
                    <td>
                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn-com-ghost"
                          onClick={() =>
                            setAccountModal({
                              mode: "edit",
                              id: account.id,
                              values: {
                                name: account.name,
                                segment: account.segment || "",
                                organization: account.organization || "",
                                city: account.city || "",
                                contact_name: account.contact_name || "",
                                contact_email: account.contact_email || "",
                                contact_phone: account.contact_phone || "",
                                notes: account.notes || "",
                              },
                            })
                          }
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn-com"
                          onClick={() =>
                            setOppModal({
                              accountId: account.id,
                              title: `Oportunidad ${account.name}`,
                              estimated_value_usd: "",
                              next_followup_date: "",
                              notes: "",
                            })
                          }
                        >
                          + Oportunidad
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {accountModal ? (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <h2>
              {accountModal.mode === "edit" ? "Editar cuenta" : "Nueva cuenta"}
            </h2>
            <div className="form-grid">
              <label>
                Nombre
                <input
                  value={accountModal.values.name}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: { ...accountModal.values, name: e.target.value },
                    })
                  }
                />
              </label>
              <label>
                Segmento
                <select
                  value={accountModal.values.segment}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: {
                        ...accountModal.values,
                        segment: e.target.value,
                      },
                    })
                  }
                >
                  <option value="">Sin segmento</option>
                  {ACCOUNT_SEGMENTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Organización
                <input
                  value={accountModal.values.organization}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: {
                        ...accountModal.values,
                        organization: e.target.value,
                      },
                    })
                  }
                />
              </label>
              <label>
                Ciudad
                <input
                  value={accountModal.values.city}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: { ...accountModal.values, city: e.target.value },
                    })
                  }
                />
              </label>
              <label>
                Contacto
                <input
                  value={accountModal.values.contact_name}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: {
                        ...accountModal.values,
                        contact_name: e.target.value,
                      },
                    })
                  }
                />
              </label>
              <label>
                Teléfono
                <input
                  value={accountModal.values.contact_phone}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: {
                        ...accountModal.values,
                        contact_phone: e.target.value,
                      },
                    })
                  }
                />
              </label>
              <label>
                Email
                <input
                  value={accountModal.values.contact_email}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: {
                        ...accountModal.values,
                        contact_email: e.target.value,
                      },
                    })
                  }
                />
              </label>
              <label>
                Notas
                <textarea
                  value={accountModal.values.notes}
                  onChange={(e) =>
                    setAccountModal({
                      ...accountModal,
                      values: { ...accountModal.values, notes: e.target.value },
                    })
                  }
                />
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="btn-com" onClick={() => void saveAccount()}>
                  Guardar
                </button>
                <button
                  type="button"
                  className="btn-com-ghost"
                  onClick={() => setAccountModal(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {oppModal ? (
        <div className="modal-backdrop">
          <div className="modal-sheet">
            <h2>Nueva oportunidad</h2>
            <div className="form-grid">
              <label>
                Título
                <input
                  value={oppModal.title}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, title: e.target.value })
                  }
                />
              </label>
              <label>
                Valor estimado USD
                <input
                  type="number"
                  value={oppModal.estimated_value_usd}
                  onChange={(e) =>
                    setOppModal({
                      ...oppModal,
                      estimated_value_usd: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                Próximo seguimiento
                <input
                  type="date"
                  value={oppModal.next_followup_date}
                  onChange={(e) =>
                    setOppModal({
                      ...oppModal,
                      next_followup_date: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                Nota
                <textarea
                  value={oppModal.notes}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, notes: e.target.value })
                  }
                />
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn-com"
                  onClick={() => void saveOpportunity()}
                >
                  Crear
                </button>
                <button
                  type="button"
                  className="btn-com-ghost"
                  onClick={() => setOppModal(null)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
