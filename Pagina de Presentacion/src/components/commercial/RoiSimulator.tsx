"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePresentationMode } from "@/components/commercial/PresentationMode";
import {
  calculateRoi,
  estimateCommissionUsd,
} from "@/lib/commercial/roi-engine";
import { formatUsd } from "@/lib/commercial/queries-client";

export type RoiEquipmentOption = {
  id: string;
  name: string;
  list_price_usd: number | null;
  commission_percent: number | null;
  preset?: string;
};

const PRESETS: Array<{ label: string; price: number }> = [
  { label: "Rayos X Fijo", price: 68500 },
  { label: "Digitalización Panel DR", price: 24800 },
  { label: "Arco en C / Alta Complejidad", price: 150000 },
  { label: "Combo Odontología", price: 6200 },
];

type RoiSimulatorProps = {
  equipment: RoiEquipmentOption[];
};

export function RoiSimulator({ equipment }: RoiSimulatorProps) {
  const { presentationMode, enterPresentation, exitPresentation } =
    usePresentationMode();
  const [selectedId, setSelectedId] = useState(equipment[0]?.id ?? "");
  const selected = equipment.find((item) => item.id === selectedId) ?? null;

  const [price, setPrice] = useState(selected?.list_price_usd ?? 150000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(30);
  const [termMonths, setTermMonths] = useState(36);
  const [annualRate, setAnnualRate] = useState(9);
  const [studyValue, setStudyValue] = useState(45);
  const [studiesPerDay, setStudiesPerDay] = useState(12);
  const [workingDays, setWorkingDays] = useState(22);
  const [operatingCost, setOperatingCost] = useState(25);

  const result = useMemo(
    () =>
      calculateRoi({
        equipmentPriceUsd: price,
        downPaymentPercent,
        termMonths,
        annualRatePercent: annualRate,
        studyValueUsd: studyValue,
        studiesPerDay,
        workingDaysPerMonth: workingDays,
        operatingCostPercent: operatingCost,
      }),
    [
      price,
      downPaymentPercent,
      termMonths,
      annualRate,
      studyValue,
      studiesPerDay,
      workingDays,
      operatingCost,
    ],
  );

  const commissionUsd = estimateCommissionUsd(
    price,
    selected?.commission_percent ?? 0,
  );

  function applyEquipment(id: string) {
    setSelectedId(id);
    const item = equipment.find((row) => row.id === id);
    if (item?.list_price_usd != null) setPrice(Number(item.list_price_usd));
  }

  return (
    <div className="roi-layout">
      <section className="panel-card">
        <h2>{presentationMode ? "Escenario en vivo" : "Parámetros"}</h2>

        <div className="com-form">
          <label>
            Equipo del catálogo
            <select
              value={selectedId}
              onChange={(e) => applyEquipment(e.target.value)}
            >
              <option value="">Personalizado</option>
              {equipment.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.list_price_usd != null
                    ? ` · ${formatUsd(item.list_price_usd)}`
                    : ""}
                </option>
              ))}
            </select>
          </label>

          <div className="filters-row">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="btn-com-ghost"
                onClick={() => {
                  setSelectedId("");
                  setPrice(preset.price);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <label className="range-field">
            Precio del equipo (USD): {formatUsd(price)}
            <input
              type="range"
              min={5000}
              max={250000}
              step={500}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </label>

          <label className="range-field">
            Anticipo (%): {downPaymentPercent}%
            <input
              type="range"
              min={0}
              max={100}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
            />
          </label>

          <label className="range-field">
            Plazo (meses, 0 = contado): {termMonths}
            <input
              type="range"
              min={0}
              max={72}
              value={termMonths}
              onChange={(e) => setTermMonths(Number(e.target.value))}
            />
          </label>

          <label className="range-field">
            Tasa nominal anual USD (%): {annualRate}%
            <input
              type="range"
              min={0}
              max={30}
              step={0.5}
              value={annualRate}
              onChange={(e) => setAnnualRate(Number(e.target.value))}
            />
          </label>

          <div className="com-grid-2">
            <label>
              Valor promedio estudio (USD)
              <input
                type="number"
                value={studyValue}
                onChange={(e) => setStudyValue(Number(e.target.value))}
              />
            </label>
            <label>
              Estudios por día
              <input
                type="number"
                value={studiesPerDay}
                onChange={(e) => setStudiesPerDay(Number(e.target.value))}
              />
            </label>
            <label>
              Días hábiles / mes
              <input
                type="number"
                value={workingDays}
                onChange={(e) => setWorkingDays(Number(e.target.value))}
              />
            </label>
            <label>
              Costo operativo (%)
              <input
                type="number"
                value={operatingCost}
                onChange={(e) => setOperatingCost(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="private-only">
            {!presentationMode ? (
              <button
                type="button"
                className="btn-com"
                onClick={enterPresentation}
              >
                Modo Presentación
              </button>
            ) : null}
          </div>
          {presentationMode ? (
            <button
              type="button"
              className="btn-com-ghost"
              onClick={exitPresentation}
            >
              Salir de Modo Presentación
            </button>
          ) : null}
        </div>
      </section>

      <section className="panel-card roi-panel">
        {!presentationMode && selected?.commission_percent != null ? (
          <div className="commission-badge private-only">
            Comisión ref. {formatUsd(commissionUsd)}
          </div>
        ) : null}

        <div className="roi-star">
          <span>Estudios por día para cubrir la cuota</span>
          <strong>
            {Number.isFinite(result.studiesPerDayToCoverPayment)
              ? result.studiesPerDayToCoverPayment.toFixed(1)
              : "—"}
          </strong>
        </div>

        <div className="roi-metrics">
          <div>
            <span>Cuota mensual</span>
            <strong>{formatUsd(result.monthlyPaymentUsd)}</strong>
          </div>
          <div>
            <span>Anticipo</span>
            <strong>{formatUsd(result.downPaymentUsd)}</strong>
          </div>
          <div>
            <span>Ingreso neto mensual post-cuota</span>
            <strong>{formatUsd(result.netMonthlyAfterDebtUsd)}</strong>
          </div>
          <div>
            <span>Payback / ROI anual</span>
            <strong>
              {result.paybackMonth != null
                ? `Mes ${result.paybackMonth}`
                : "Sin repago en horizonte"}{" "}
              ·{" "}
              {result.annualRoiPercent != null
                ? `${result.annualRoiPercent.toFixed(1)}%`
                : "—"}
            </strong>
          </div>
        </div>

        <div style={{ width: "100%", height: 320, marginTop: 16 }}>
          <ResponsiveContainer>
            <LineChart data={result.series}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" />
              <XAxis
                dataKey="month"
                stroke="#8fa0b5"
                tick={{ fill: "#8fa0b5", fontSize: 11 }}
              />
              <YAxis
                stroke="#8fa0b5"
                tick={{ fill: "#8fa0b5", fontSize: 11 }}
                tickFormatter={(value: number) =>
                  `${Math.round(value / 1000)}k`
                }
              />
              <Tooltip
                contentStyle={{
                  background: "#101f36",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 8,
                }}
                formatter={(value) => formatUsd(Number(value ?? 0))}
                labelFormatter={(label) => `Mes ${label}`}
              />
              <ReferenceLine y={0} stroke="#54d0ce" strokeDasharray="4 4" />
              {result.paybackMonth != null ? (
                <ReferenceLine
                  x={result.paybackMonth}
                  stroke="#d11e32"
                  strokeDasharray="3 3"
                />
              ) : null}
              <Line
                type="monotone"
                dataKey="cumulativeUsd"
                stroke="#54d0ce"
                strokeWidth={2.5}
                dot={false}
                name="Flujo acumulado"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
