# Techni Biomédica

## Product Purpose

Plataforma web de Techni Biomédica: servicio técnico biomédico especializado y representación comercial de equipamiento de diagnóstico por imágenes (GBA y Tridiagnos) en Mendoza y Argentina. Une credibilidad técnica de campo con un Sales OS privado para cerrar propuestas de alto valor.

## Users

- Directores médicos y dueños de clínicas / sanatorios
- Responsables de centros de diagnóstico por imágenes
- Odontólogos y jefes de servicio que evalúan CAPEX
- Jefes de mantenimiento / ingeniería clínica
- Equipo comercial interno (admin) de Techni Biomédica

Ticket típico de evaluación: USD 10.000 a USD 150.000+.

## Platform

web

## Modes by surface

- `/`, `/equipamiento/*`: Persuade (showroom técnico)
- `/propuesta/[token]`: Read + Persuade (documento ejecutivo)
- `/login`, `/registro`, `/portal/*`: Operate (confianza, baja fricción)
- `/comercial/*`: Operate (Sales OS denso, modo oscuro)

## Principles

1. Ingeniería médica europea/clínica: sobria, editorial, espaciada.
2. Cero estética “startup SaaS hecha con IA”: sin pills decorativas, cards anidadas ni degradados púrpura.
3. Precios, costos y comisiones nunca en superficies públicas.
4. Microcopy técnico, humano y rioplatense profesional.
5. Paleta oficial inquebrantable: navy `#07152a`, navy-soft `#101f36`, red `#d11e32`, cyan `#54d0ce`, paper `#f4f6f9`, white `#ffffff`, line `#e2e7ee`.

## Constraints

- Next.js 16 App Router + Supabase SSR + Netlify
- `requireAdmin()` en todo `/comercial/*` y `/api/comercial/*`
- Propuestas públicas solo por `share_token` con rate limit
