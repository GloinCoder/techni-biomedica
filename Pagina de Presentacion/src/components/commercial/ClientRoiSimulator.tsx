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
import type { QuoteRoiSnapshot } from "@/lib/commercial/crm";
import { calculateRoi } from "@/lib/commercial/roi-engine";

type Props = { snapshot: QuoteRoiSnapshot };

function money(value: number) {
  return value.toLocaleString("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function ClientRoiSimulator({ snapshot }: Props) {
  const [studyValueUsd, setStudyValueUsd] = useState(snapshot.studyValueUsd);
  const [studiesPerDay, setStudiesPerDay] = useState(snapshot.studiesPerDay);

  const result = useMemo(
    () =>
      calculateRoi({
        ...snapshot,
        studyValueUsd,
        studiesPerDay,
      }),
    [snapshot, studyValueUsd, studiesPerDay],
  );

  return (
    <section className="prop-card">
      <h2>Simulador de repago</h2>
      <p className="prop-muted">
        Ajustá estudios diarios y valor promedio para estimar cobertura de cuota
        y mes de recuperación.
      </p>
      <div className="prop-roi-controls">
        <label>
          Estudios por día
          <input
            type="range"
            min={1}
            max={40}
            value={studiesPerDay}
            onChange={(e) => setStudiesPerDay(Number(e.target.value))}
          />
          <strong>{studiesPerDay}</strong>
        </label>
        <label>
          Valor promedio del estudio (USD)
          <input
            type="range"
            min={10}
            max={200}
            value={studyValueUsd}
            onChange={(e) => setStudyValueUsd(Number(e.target.value))}
          />
          <strong>{money(studyValueUsd)}</strong>
        </label>
      </div>
      <div className="prop-roi-metrics">
        <article>
          <span>Estudios/día para cubrir cuota</span>
          <strong>
            {Number.isFinite(result.studiesPerDayToCoverPayment)
              ? result.studiesPerDayToCoverPayment.toFixed(1)
              : "—"}
          </strong>
        </article>
        <article>
          <span>Mes de repago estimado</span>
          <strong>
            {result.paybackMonth ? `Mes ${result.paybackMonth}` : "Más de 60"}
          </strong>
        </article>
        <article>
          <span>Cuota mensual ref.</span>
          <strong>{money(result.monthlyPaymentUsd)}</strong>
        </article>
      </div>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={result.series}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(value) => money(Number(value ?? 0))}
              labelFormatter={(label) => `Mes ${label}`}
            />
            <ReferenceLine y={0} stroke="#d11e32" />
            <Line
              type="monotone"
              dataKey="cumulativeUsd"
              stroke="#07152a"
              strokeWidth={2}
              dot={false}
              name="Acumulado"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
