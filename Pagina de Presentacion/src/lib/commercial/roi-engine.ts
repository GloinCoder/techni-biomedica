export type RoiInputs = {
  equipmentPriceUsd: number;
  downPaymentPercent: number;
  termMonths: number;
  annualRatePercent: number;
  studyValueUsd: number;
  studiesPerDay: number;
  workingDaysPerMonth: number;
  operatingCostPercent: number;
};

export type RoiMonthPoint = {
  month: number;
  cumulativeUsd: number;
  netMonthlyUsd: number;
};

export type RoiResult = {
  downPaymentUsd: number;
  financedUsd: number;
  monthlyPaymentUsd: number;
  grossMonthlyUsd: number;
  netMonthlyBeforeDebtUsd: number;
  netMonthlyAfterDebtUsd: number;
  studiesPerDayToCoverPayment: number;
  paybackMonth: number | null;
  annualRoiPercent: number | null;
  series: RoiMonthPoint[];
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateMonthlyPayment(
  principal: number,
  annualRatePercent: number,
  termMonths: number,
): number {
  if (principal <= 0 || termMonths <= 0) return 0;
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate <= 0) {
    return principal / termMonths;
  }
  const factor = (1 + monthlyRate) ** termMonths;
  return (principal * monthlyRate * factor) / (factor - 1);
}

export function calculateRoi(
  raw: RoiInputs,
  horizonMonths = 60,
): RoiResult {
  const equipmentPriceUsd = Math.max(0, raw.equipmentPriceUsd);
  const downPaymentPercent = clamp(raw.downPaymentPercent, 0, 100);
  const termMonths = Math.max(0, Math.floor(raw.termMonths));
  const annualRatePercent = Math.max(0, raw.annualRatePercent);
  const studyValueUsd = Math.max(0, raw.studyValueUsd);
  const studiesPerDay = Math.max(0, raw.studiesPerDay);
  const workingDaysPerMonth = Math.max(1, raw.workingDaysPerMonth);
  const operatingCostPercent = clamp(raw.operatingCostPercent, 0, 95);

  const downPaymentUsd = (equipmentPriceUsd * downPaymentPercent) / 100;
  const financedUsd = Math.max(0, equipmentPriceUsd - downPaymentUsd);
  const monthlyPaymentUsd =
    termMonths === 0
      ? 0
      : calculateMonthlyPayment(financedUsd, annualRatePercent, termMonths);

  const grossMonthlyUsd = studiesPerDay * workingDaysPerMonth * studyValueUsd;
  const netMonthlyBeforeDebtUsd =
    grossMonthlyUsd * (1 - operatingCostPercent / 100);
  const netPerStudyUsd = studyValueUsd * (1 - operatingCostPercent / 100);

  const studiesPerDayToCoverPayment =
    netPerStudyUsd <= 0 || workingDaysPerMonth <= 0
      ? Number.POSITIVE_INFINITY
      : monthlyPaymentUsd / (netPerStudyUsd * workingDaysPerMonth);

  const series: RoiMonthPoint[] = [];
  let cumulative = -downPaymentUsd;
  if (termMonths === 0) {
    cumulative = -equipmentPriceUsd;
  }

  let paybackMonth: number | null = cumulative >= 0 ? 0 : null;

  for (let month = 1; month <= horizonMonths; month += 1) {
    const debt = month <= termMonths ? monthlyPaymentUsd : 0;
    const netMonthlyUsd = netMonthlyBeforeDebtUsd - debt;
    cumulative += netMonthlyUsd;
    series.push({ month, cumulativeUsd: cumulative, netMonthlyUsd });
    if (paybackMonth == null && cumulative >= 0) {
      paybackMonth = month;
    }
  }

  const yearNet =
    series.slice(0, 12).reduce((sum, point) => sum + point.netMonthlyUsd, 0);
  const annualRoiPercent =
    equipmentPriceUsd > 0 ? (yearNet / equipmentPriceUsd) * 100 : null;

  return {
    downPaymentUsd,
    financedUsd,
    monthlyPaymentUsd,
    grossMonthlyUsd,
    netMonthlyBeforeDebtUsd,
    netMonthlyAfterDebtUsd: netMonthlyBeforeDebtUsd - monthlyPaymentUsd,
    studiesPerDayToCoverPayment,
    paybackMonth,
    annualRoiPercent,
    series,
  };
}

export function estimateCommissionUsd(
  listPriceUsd: number,
  commissionPercent: number,
): number {
  return (Math.max(0, listPriceUsd) * Math.max(0, commissionPercent)) / 100;
}

export function estimateMarginUsd(
  listPriceUsd: number,
  costPriceUsd: number,
): number {
  return Math.max(0, listPriceUsd) - Math.max(0, costPriceUsd);
}
