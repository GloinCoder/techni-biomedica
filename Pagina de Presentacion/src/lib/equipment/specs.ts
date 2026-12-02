export function featuredSpecs(
  specs: Record<string, string>,
  limit = 3,
): Array<{ label: string; value: string }> {
  const preferred = [
    "Generador",
    "Detector",
    "Rango kV",
    "Norma / DICOM",
    "Sensor",
    "Conectividad",
  ];

  const entries = Object.entries(specs);
  const picked: Array<{ label: string; value: string }> = [];

  for (const label of preferred) {
    const match = entries.find(([key]) => key === label);
    if (match) {
      picked.push({ label: match[0], value: match[1] });
    }
    if (picked.length >= limit) return picked;
  }

  for (const [label, value] of entries) {
    if (picked.some((item) => item.label === label)) continue;
    picked.push({ label, value });
    if (picked.length >= limit) break;
  }

  return picked;
}
