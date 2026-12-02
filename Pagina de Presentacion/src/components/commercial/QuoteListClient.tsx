"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  QUOTE_STATUS_LABELS,
  QUOTE_STATUSES,
  type QuoteStatus,
} from "@/lib/commercial/crm";
import { formatUsd } from "@/lib/commercial/queries-client";

type QuoteRow = {
  id: string;
  quote_number: string;
  share_token: string;
  total_usd: number | null;
  status: string;
  valid_until: string | null;
  viewed_at: string | null;
  account?: { name: string; contact_phone?: string | null } | null;
};

function formatViewed(iso: string) {
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm} ${hh}:${mi}`;
}

function proposalUrl(token: string) {
  if (typeof window === "undefined") return `/propuesta/${token}`;
  return `${window.location.origin}/propuesta/${token}`;
}

export function QuoteListClient() {
  const [quotes, setQuotes] = useState<QuoteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/comercial/quotes");
    if (!res.ok) {
      setError("No se pudieron cargar las cotizaciones.");
      setLoading(false);
      return;
    }
    const json = await res.json();
    setQuotes(json.quotes ?? []);
    setLoading(false);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function changeStatus(id: string, status: QuoteStatus) {
    const res = await fetch(`/api/comercial/quotes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      setError("No se pudo cambiar el estado.");
      return;
    }
    await load();
  }

  async function copyLink(token: string) {
    const url = proposalUrl(token);
    await navigator.clipboard.writeText(url);
    setMsg("Link copiado.");
    setTimeout(() => setMsg(null), 2000);
  }

  return (
    <>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <Link className="btn-com" href="/comercial/cotizador/nuevo">
          Nueva cotización
        </Link>
      </div>
      {error ? <p className="field-error">{error}</p> : null}
      {msg ? <p className="comercial-lead">{msg}</p> : null}
      {loading ? (
        <div className="empty-com">Cargando cotizaciones…</div>
      ) : quotes.length === 0 ? (
        <div className="empty-com">Todavía no hay presupuestos.</div>
      ) : (
        <div className="table-wrap panel-card">
          <table className="comercial-table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cuenta</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Validez</th>
                <th>Lectura</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => {
                const url = proposalUrl(quote.share_token);
                const wa = `https://wa.me/5492617074270?text=${encodeURIComponent(
                  `Hola, le comparto la propuesta comercial ${quote.quote_number} de Techni Biomédica: ${url}`,
                )}`;
                return (
                  <tr key={quote.id}>
                    <td>
                      <strong>{quote.quote_number}</strong>
                    </td>
                    <td>{quote.account?.name || "—"}</td>
                    <td>{formatUsd(Number(quote.total_usd ?? 0))}</td>
                    <td>
                      <select
                        value={quote.status}
                        onChange={(e) =>
                          void changeStatus(
                            quote.id,
                            e.target.value as QuoteStatus,
                          )
                        }
                      >
                        {QUOTE_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {QUOTE_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{quote.valid_until || "—"}</td>
                    <td>
                      {quote.viewed_at ? (
                        <span className="viewed-badge">
                          Visto el {formatViewed(quote.viewed_at)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <div className="card-actions">
                        <button
                          type="button"
                          className="btn-com-ghost"
                          onClick={() => void copyLink(quote.share_token)}
                        >
                          Copiar link
                        </button>
                        <a
                          className="btn-com-ghost"
                          href={wa}
                          target="_blank"
                          rel="noreferrer"
                        >
                          WhatsApp
                        </a>
                        <a
                          className="btn-com-ghost"
                          href={`/api/comercial/quotes/${quote.id}/pdf`}
                        >
                          PDF
                        </a>
                        <Link
                          className="btn-com"
                          href={`/comercial/cotizador/${quote.id}`}
                        >
                          Editar
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
