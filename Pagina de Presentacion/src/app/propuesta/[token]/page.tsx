import type { Metadata } from "next";
import Image from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ClientRoiSimulator } from "@/components/commercial/ClientRoiSimulator";
import { CONTACT, SITE } from "@/lib/constants";
import { isShareToken, sumQuoteItems } from "@/lib/commercial/crm";
import {
  getPublicQuoteByToken,
  hasRoiSnapshot,
  markQuoteViewedIfNeeded,
} from "@/lib/commercial/quotes";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import "./../propuesta.css";

export const instant = false;

type Props = { params: Promise<{ token: string }> };

function money(value: number) {
  return value.toLocaleString("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  if (!isShareToken(token)) {
    return { title: "Propuesta", robots: { index: false, follow: false } };
  }
  const quote = await getPublicQuoteByToken(token);
  return {
    title: quote
      ? `Propuesta ${quote.quote_number} | ${SITE.name}`
      : "Propuesta",
    robots: { index: false, follow: false },
  };
}

export default async function PropuestaPage({ params }: Props) {
  const { token: raw } = await params;
  const token = (raw || "").trim();
  if (!isShareToken(token)) notFound();

  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip") ||
    "unknown";
  const limit = await checkRateLimit(`propuesta-view:${ip}`, 30, 10 * 60);
  if (!limit.allowed) notFound();

  const quote = await getPublicQuoteByToken(token);
  if (!quote) notFound();

  let isAdmin = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      isAdmin = profile?.role === "admin";
    }
  } catch {
    isAdmin = false;
  }

  await markQuoteViewedIfNeeded(token, isAdmin);

  const baseItems = quote.items.filter((item) => !item.is_optional);
  const optionalItems = quote.items.filter((item) => item.is_optional);
  const total = quote.total_usd ?? sumQuoteItems(quote.items, false);
  const expired =
    quote.valid_until &&
    quote.valid_until < new Date().toISOString().slice(0, 10);
  const issued = new Date(quote.created_at).toLocaleDateString("es-AR");
  const valid = quote.valid_until
    ? new Date(quote.valid_until).toLocaleDateString("es-AR")
    : "—";

  const wa = `https://wa.me/5492617074270?text=${encodeURIComponent(
    `Hola Techni Biomédica, quiero aceptar / coordinar la propuesta ${quote.quote_number}.`,
  )}`;

  return (
    <main className="propuesta-page">
      <div className="propuesta-shell">
        <header className="propuesta-header">
          <div className="propuesta-brand">
            <Image
              src="/assets/logo-techni-biomedica.png"
              alt={SITE.name}
              width={160}
              height={48}
              priority
            />
            <div>
              <strong>{SITE.name}</strong>
              <span className="prop-muted" style={{ margin: 0 }}>
                Propuesta comercial privada
              </span>
            </div>
          </div>
          <div className="propuesta-meta">
            <div className="quote-no">{quote.quote_number}</div>
            <div>Emisión: {issued}</div>
            <div>Vigencia: {valid}</div>
          </div>
        </header>

        {expired ? (
          <p className="prop-expired">
            Esta propuesta está vencida. Coordiná una actualización por WhatsApp.
          </p>
        ) : null}

        <section className="prop-card">
          <h2>Institución destinataria</h2>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 750 }}>
            {quote.account?.name || "Cliente"}
          </p>
          <p className="prop-muted" style={{ marginBottom: 0 }}>
            {[quote.account?.organization, quote.account?.city, quote.account?.contact_name]
              .filter(Boolean)
              .join(" · ") || "—"}
          </p>
        </section>

        <section className="prop-card">
          <h2>Equipamiento e ítems incluidos</h2>
          <table className="prop-table">
            <thead>
              <tr>
                <th>Ítem</th>
                <th>Cant.</th>
                <th>Unitario</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {baseItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    {item.description ? (
                      <div className="prop-muted" style={{ margin: 0 }}>
                        {item.description}
                      </div>
                    ) : null}
                  </td>
                  <td>{item.quantity}</td>
                  <td>{money(item.unit_price_usd)}</td>
                  <td>{money(item.quantity * item.unit_price_usd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="prop-total">
            <span>Total base</span>
            <strong>{money(Number(total))}</strong>
          </div>
        </section>

        {optionalItems.length ? (
          <section className="prop-card">
            <h2>Opcionales sugeridos</h2>
            <table className="prop-table">
              <thead>
                <tr>
                  <th>Ítem</th>
                  <th>Cant.</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {optionalItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td>{money(item.quantity * item.unit_price_usd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
          }}
          className="prop-two"
        >
          <section className="prop-card">
            <h2>Condiciones de financiación</h2>
            <p className="prop-muted" style={{ whiteSpace: "pre-wrap" }}>
              {quote.financing_terms || "A coordinar con el equipo comercial."}
            </p>
          </section>
          <section className="prop-card">
            <h2>Garantía y respaldo técnico</h2>
            <p className="prop-muted" style={{ whiteSpace: "pre-wrap" }}>
              {quote.warranty_terms ||
                "Soporte técnico autorizado Techni Biomédica."}
            </p>
          </section>
        </div>

        {hasRoiSnapshot(quote.roi_snapshot) ? (
          <ClientRoiSimulator snapshot={quote.roi_snapshot} />
        ) : null}

        <div className="prop-actions">
          <a className="prop-btn" href={`/api/propuesta/${token}/pdf`}>
            Descargar Propuesta en PDF
          </a>
          <a
            className="prop-btn-ghost"
            href={wa}
            target="_blank"
            rel="noreferrer"
          >
            Aceptar / Coordinar por WhatsApp
          </a>
        </div>

        <p className="prop-muted" style={{ marginTop: 24 }}>
          {SITE.name} · {CONTACT.email} · Documento privado no indexable.
        </p>
      </div>
    </main>
  );
}
