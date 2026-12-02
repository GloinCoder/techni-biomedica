"use client";

import { useEffect, useMemo, useState } from "react";
import { ACCOUNT_SEGMENTS } from "@/lib/commercial/crm";

type Account = {
  id: string;
  name: string;
  city: string | null;
  segment: string | null;
};

type Survey = {
  id: string;
  account_id: string;
  status: string;
  created_at: string;
  survey_data: Record<string, unknown>;
  photo_urls?: string[];
  account?: Account | null;
};

const POWER_PRESETS = [
  "Monofásica 220V",
  "Trifásica 380V",
  "A verificar",
];

type Props = { initialAccountId?: string | null };

export function SurveyClient({ initialAccountId }: Props) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [filterAccount, setFilterAccount] = useState(initialAccountId || "all");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [accountId, setAccountId] = useState(initialAccountId || "");
  const [quickAccount, setQuickAccount] = useState(false);
  const [newAccount, setNewAccount] = useState({
    name: "",
    segment: "Clinica_Sanatorio",
    city: "",
    contact_name: "",
    contact_phone: "",
  });
  const [currentEquipment, setCurrentEquipment] = useState("");
  const [painPoints, setPainPoints] = useState("");
  const [roomDimensions, setRoomDimensions] = useState("");
  const [powerSupply, setPowerSupply] = useState(POWER_PRESETS[0]);
  const [leadShielding, setLeadShielding] = useState("");
  const [hasPacs, setHasPacs] = useState(false);
  const [recommendations, setRecommendations] = useState("");
  const [photoPaths, setPhotoPaths] = useState<string[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const [a, s] = await Promise.all([
      fetch("/api/comercial/accounts"),
      fetch("/api/comercial/surveys"),
    ]);
    if (a.ok) setAccounts((await a.json()).accounts ?? []);
    if (s.ok) setSurveys((await s.json()).surveys ?? []);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    if (filterAccount === "all") return surveys;
    return surveys.filter((s) => s.account_id === filterAccount);
  }, [surveys, filterAccount]);

  async function ensureAccount(): Promise<string | null> {
    if (!quickAccount) return accountId || null;
    const res = await fetch("/api/comercial/accounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newAccount.name,
        segment: newAccount.segment,
        city: newAccount.city || null,
        contact_name: newAccount.contact_name || null,
        contact_phone: newAccount.contact_phone || null,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(json.error || "No se pudo crear la cuenta.");
      return null;
    }
    return json.account.id as string;
  }

  async function onUpload(fileList: FileList | null) {
    if (!fileList?.length) return;
    setUploading(true);
    setError(null);
    for (const file of Array.from(fileList)) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/comercial/surveys/upload", {
        method: "POST",
        body: form,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error || "Error al subir foto.");
        break;
      }
      setPhotoPaths((prev) => [...prev, json.path]);
      if (json.url) setPhotoUrls((prev) => [...prev, json.url]);
    }
    setUploading(false);
  }

  async function saveSurvey() {
    setSaving(true);
    setError(null);
    const ensured = await ensureAccount();
    if (!ensured) {
      setSaving(false);
      if (!quickAccount) setError("Seleccioná una cuenta.");
      return;
    }
    const res = await fetch("/api/comercial/surveys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        account_id: ensured,
        status: "completed",
        survey_data: {
          current_equipment: currentEquipment,
          pain_points: painPoints,
          room_dimensions: roomDimensions,
          power_supply: powerSupply,
          lead_shielding_status: leadShielding,
          has_pacs_dicom: hasPacs,
          photo_paths: photoPaths,
          recommendations,
          city: newAccount.city || undefined,
        },
      }),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(json.error || "No se pudo guardar.");
      return;
    }
    setCreating(false);
    setCurrentEquipment("");
    setPainPoints("");
    setRoomDimensions("");
    setLeadShielding("");
    setRecommendations("");
    setPhotoPaths([]);
    setPhotoUrls([]);
    await load();
  }

  return (
    <>
      {!creating ? (
        <>
          <button
            type="button"
            className="btn-com big-action"
            onClick={() => setCreating(true)}
          >
            Nuevo Relevamiento
          </button>
          <div style={{ margin: "14px 0", display: "flex", gap: 8 }}>
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              style={{ minHeight: 40, flex: 1 }}
            >
              <option value="all">Todas las clínicas</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-com">Sin relevamientos todavía.</div>
          ) : (
            <div className="table-wrap panel-card">
              <table className="comercial-table">
                <thead>
                  <tr>
                    <th>Clínica</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Fotos</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((survey) => (
                    <tr key={survey.id}>
                      <td>{survey.account?.name || "—"}</td>
                      <td>
                        {new Date(survey.created_at).toLocaleDateString("es-AR")}
                      </td>
                      <td>{survey.status}</td>
                      <td>{survey.photo_urls?.length ?? 0}</td>
                      <td>
                        <a
                          className="btn-com"
                          href={`/api/comercial/surveys/${survey.id}/pdf`}
                        >
                          PDF informe
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <section className="panel-card form-grid">
          <h2 style={{ margin: 0, color: "#fff" }}>Relevamiento de sala</h2>
          {error ? <p className="field-error">{error}</p> : null}
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={quickAccount}
              onChange={(e) => setQuickAccount(e.target.checked)}
            />
            Crear cuenta nueva inline
          </label>
          {quickAccount ? (
            <>
              <label>
                Nombre clínica
                <input
                  value={newAccount.name}
                  onChange={(e) =>
                    setNewAccount({ ...newAccount, name: e.target.value })
                  }
                />
              </label>
              <label>
                Segmento
                <select
                  value={newAccount.segment}
                  onChange={(e) =>
                    setNewAccount({ ...newAccount, segment: e.target.value })
                  }
                >
                  {ACCOUNT_SEGMENTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Ciudad
                <input
                  value={newAccount.city}
                  onChange={(e) =>
                    setNewAccount({ ...newAccount, city: e.target.value })
                  }
                />
              </label>
              <label>
                Contacto
                <input
                  value={newAccount.contact_name}
                  onChange={(e) =>
                    setNewAccount({
                      ...newAccount,
                      contact_name: e.target.value,
                    })
                  }
                />
              </label>
            </>
          ) : (
            <label>
              Cuenta existente
              <select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                <option value="">Seleccionar…</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label>
            Equipos actuales en sala
            <textarea
              value={currentEquipment}
              onChange={(e) => setCurrentEquipment(e.target.value)}
            />
          </label>
          <label>
            Dolores / fallas detectadas
            <textarea
              value={painPoints}
              onChange={(e) => setPainPoints(e.target.value)}
            />
          </label>
          <label>
            Medidas de sala
            <input
              value={roomDimensions}
              onChange={(e) => setRoomDimensions(e.target.value)}
              placeholder="ej. 4.2 x 3.8 x 2.7 m"
            />
          </label>
          <label>
            Alimentación eléctrica
            <select
              value={POWER_PRESETS.includes(powerSupply) ? powerSupply : "custom"}
              onChange={(e) => {
                if (e.target.value === "custom") return;
                setPowerSupply(e.target.value);
              }}
            >
              {POWER_PRESETS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value="custom">Otro / texto libre</option>
            </select>
          </label>
          <label>
            Detalle alimentación
            <input
              value={powerSupply}
              onChange={(e) => setPowerSupply(e.target.value)}
            />
          </label>
          <label>
            Blindaje plomado
            <input
              value={leadShielding}
              onChange={(e) => setLeadShielding(e.target.value)}
            />
          </label>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={hasPacs}
              onChange={(e) => setHasPacs(e.target.checked)}
            />
            Tiene PACS / DICOM
          </label>
          <label>
            Recomendaciones de pre-instalación
            <textarea
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
            />
          </label>
          <label>
            Fotos de sala
            <input
              type="file"
              accept="image/*"
              capture="environment"
              multiple
              disabled={uploading}
              onChange={(e) => void onUpload(e.target.files)}
            />
          </label>
          {photoUrls.length ? (
            <div className="survey-photo-grid">
              {photoUrls.map((url) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={url} src={url} alt="Foto de relevamiento" />
              ))}
            </div>
          ) : null}
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn-com big-action"
              disabled={saving || uploading}
              onClick={() => void saveSurvey()}
            >
              {saving ? "Guardando…" : "Guardar relevamiento"}
            </button>
            <button
              type="button"
              className="btn-com-ghost"
              onClick={() => setCreating(false)}
            >
              Cancelar
            </button>
          </div>
        </section>
      )}
    </>
  );
}
