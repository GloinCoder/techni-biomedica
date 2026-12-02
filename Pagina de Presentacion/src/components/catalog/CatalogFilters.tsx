"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { BRAND_OPTIONS, SPECIALTY_OPTIONS } from "@/lib/equipment/labels";

type CatalogFiltersProps = {
  brand: string;
  specialty: string;
  q: string;
};

export function CatalogFilters({ brand, specialty, q }: CatalogFiltersProps) {
  const router = useRouter();
  const [brandValue, setBrandValue] = useState(brand);
  const [specialtyValue, setSpecialtyValue] = useState(specialty);
  const [queryValue, setQueryValue] = useState(q);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (brandValue) params.set("brand", brandValue);
    if (specialtyValue) params.set("specialty", specialtyValue);
    if (queryValue.trim()) params.set("q", queryValue.trim());
    const qs = params.toString();
    router.push(qs ? `/equipamiento?${qs}` : "/equipamiento");
  }

  return (
    <form className="catalog-filters" onSubmit={onSubmit}>
      <label>
        Buscar
        <input
          type="search"
          name="q"
          value={queryValue}
          onChange={(event) => setQueryValue(event.target.value)}
          placeholder="Ej. panel DR, arco en C, mamógrafo…"
        />
      </label>
      <label>
        Marca
        <select
          name="brand"
          value={brandValue}
          onChange={(event) => setBrandValue(event.target.value)}
        >
          {BRAND_OPTIONS.map((option) => (
            <option key={option.value || "all-brands"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Especialidad
        <select
          name="specialty"
          value={specialtyValue}
          onChange={(event) => setSpecialtyValue(event.target.value)}
        >
          {SPECIALTY_OPTIONS.map((option) => (
            <option key={option.value || "all-specs"} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit">Filtrar</button>
    </form>
  );
}
