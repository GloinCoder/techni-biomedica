# Design System — Techni Biomédica

## Visual world

Ingeniería médica europea / clínica de alta precisión. Sobria, editorial, con ritmo vertical generoso y tipografía nítida. Parece un fabricante alemán/japonés de equipamiento biomédico, no un SaaS genérico.

## Color (oficial, inquebrantable)

| Token | Hex | Uso |
|---|---|---|
| navy | `#07152a` | Texto principal, hero, Sales OS |
| navy-soft | `#101f36` | Paneles oscuros, sidebar portal |
| navy-muted | `#526179` | Texto secundario |
| red | `#d11e32` | Acento de marca / CTA crítico |
| cyan | `#54d0ce` | Acento técnico / focus / lectura |
| paper | `#f4f6f9` | Fondo de página |
| white | `#ffffff` | Superficies |
| line | `#e2e7ee` | Bordes |

No introducir púrpuras, “AI beige”, ni degradados arcoíris.

## Typography

- Familia: **IBM Plex Sans** (técnica, clara, europea).
- Display: 30–44px, weight 700, tracking −0.03 a −0.04em.
- Body: 14–16px / 1.65–1.75, measure ≤75ch.
- Meta / labels de formularios: 11–12px, weight 600–700, sin kickers decorativos encima de H1.

## Shape & depth

- Radios: 6–10px (nunca pills `999px` decorativas en marketing).
- Bordes: `1px solid var(--line)` o navy al 8–12% en oscuro.
- Sombras: suaves con offset (`0 8px 24px rgba(7,21,42,0.06)`), no halos de color.
- Cards: una capa. Prohibido card-dentro-de-card.

## Surfaces

- **Público / propuesta:** paper + navy, documento ejecutivo.
- **Sales OS (`/comercial`):** navy denso, tablas legibles, Kanban limpio, Modo Presentación sin chrome.

## Motion

- 160–220ms ease-out en hover/focus.
- Máximo 2–3 momentos intencionales por vista; sin entradas repetidas en cada sección.

## Anti-patterns (rechazar)

- Inter/Roboto por defecto, gradient text, glassmorphism ornamental
- Badge/pill clusters, icon rows genéricas, stats strips en el hero
- Microcopy robótico o marketing vacío
